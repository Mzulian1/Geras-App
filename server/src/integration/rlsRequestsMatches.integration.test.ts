// ============================================================
// SUITE DE INTEGRACIÓN REMOTA — solo corre con RUN_REMOTE_INTEGRATION=true
//
// Protege la corrección de la migración 034. Dos políticas se
// consultaban mutuamente —la de `service_requests` leía `matches` y la
// de `matches` leía `service_requests`— y Postgres abortaba con
// "42P17: infinite recursion detected in policy". Como
// `admin_metrics_view` cuenta `service_requests`, el tablero del Panel
// Admin mostraba sus cuatro KPI en blanco.
//
// Esta suite NO usa `supabaseAdmin`: service_role se salta RLS y no
// habría notado nunca el problema. Pega con la clave anónima y un JWT
// real de Clerk, que es exactamente como leen las tres aplicaciones.
//
// Se verifican las dos direcciones. Que la lectura no reviente es la
// mitad fácil: un arreglo que negara todo también la pasaría. Por eso
// se comprueba además que cada quien siga viendo EXACTAMENTE lo suyo,
// contrastando contra el conteo real leído con service_role.
// ============================================================
import { beforeAll, describe, expect, it } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { RUN_REMOTE_INTEGRATION, requireIntegrationEnv } from "../testing/integrationGuard.js";

const anonKey = process.env.SUPABASE_ANON_KEY;

describe.skipIf(!RUN_REMOTE_INTEGRATION)("RLS: solicitudes y matches sin recursión (migración 034)", () => {
  let supabaseUrl: string;
  let clerkSecretKey: string;
  let admin: ReturnType<typeof createClient>;

  beforeAll(() => {
    const env = requireIntegrationEnv();
    supabaseUrl = env.supabaseUrl;
    clerkSecretKey = env.clerkSecretKey;
    if (!anonKey) {
      throw new Error("RUN_REMOTE_INTEGRATION=true pero falta SUPABASE_ANON_KEY");
    }
    admin = createClient(env.supabaseUrl, env.supabaseServiceRoleKey);
  });

  /** Sesión real de Clerk para un usuario, y su JWT para Supabase. */
  async function tokenDe(clerkUserId: string): Promise<string> {
    const cabeceras = {
      Authorization: `Bearer ${clerkSecretKey}`,
      "Content-Type": "application/json",
    };
    const sesion = await fetch("https://api.clerk.com/v1/sessions", {
      method: "POST",
      headers: cabeceras,
      body: JSON.stringify({ user_id: clerkUserId }),
    });
    if (!sesion.ok) throw new Error(`No se pudo crear la sesión de ${clerkUserId}`);
    const { id } = (await sesion.json()) as { id: string };

    const token = await fetch(`https://api.clerk.com/v1/sessions/${id}/tokens`, {
      method: "POST",
      headers: cabeceras,
      body: JSON.stringify({}),
    });
    if (!token.ok) throw new Error(`No se pudo emitir el token de ${clerkUserId}`);
    return ((await token.json()) as { jwt: string }).jwt;
  }

  /** Cliente que pega con la clave anónima + el JWT del usuario: con RLS. */
  function comoUsuario(jwt: string) {
    return createClient(supabaseUrl, anonKey!, {
      global: { headers: { Authorization: `Bearer ${jwt}` } },
    });
  }

  /** Un administrador real de la base, para las lecturas del panel. */
  async function buscarAdmin(): Promise<string> {
    const { data, error } = await admin
      .from("users")
      .select("clerk_id")
      .eq("role", "admin")
      .eq("active", true)
      .like("clerk_id", "user_%")
      .limit(1);
    // El error se propaga a propósito: una consulta rechazada y una base
    // sin administradores se ven igual (data vacío) y mandan a buscar el
    // problema donde no está.
    if (error) throw new Error(`No se pudo buscar un administrador: ${error.message}`);
    const clerkId = (data as { clerk_id: string }[] | null)?.[0]?.clerk_id;
    if (!clerkId) throw new Error("No hay ningún administrador con cuenta de Clerk en la base");
    return clerkId;
  }

  it("el tablero del Panel Admin vuelve a entregar sus métricas", async () => {
    const cliente = comoUsuario(await tokenDe(await buscarAdmin()));

    const { data, error } = await cliente.from("admin_metrics_view").select("*").single();

    // Antes de la 034 esto fallaba con 42P17 y el tablero quedaba en blanco.
    expect(error, error ? `${error.code}: ${error.message}` : undefined).toBeNull();

    // Los cuatro KPI que el panel muestra arriba tienen que traer valor.
    const metricas = data as Record<string, unknown>;
    for (const kpi of [
      "verified_professionals",
      "bookings_pending",
      "active_bookings",
      "residences_published",
    ]) {
      expect(metricas[kpi], `el KPI ${kpi} vino vacío`).not.toBeNull();
      expect(typeof metricas[kpi]).toBe("number");
    }
    // Abrir sesión en Clerk y consultar Supabase no entra en los 5 s
    // por defecto de vitest; mismo criterio que fullFlow.
  }, 30000);

  it("leer solicitudes y matches ya no entra en recursión", async () => {
    const cliente = comoUsuario(await tokenDe(await buscarAdmin()));

    for (const tabla of ["service_requests", "matches"] as const) {
      const { error } = await cliente.from(tabla).select("id");
      expect(error, `${tabla}: ${error?.code} ${error?.message}`).toBeNull();
    }
  }, 30000);

  it("una familia sigue viendo exactamente sus propias solicitudes", async () => {
    // Se elige una familia que de verdad tenga solicitudes: si viera 0
    // porque no tiene ninguna, la prueba no demostraría nada.
    const { data: filas, error: errorCandidatas } = await admin
      .from("service_requests")
      .select("family_user_id, users!inner(clerk_id)")
      .like("users.clerk_id", "user_%")
      .limit(50);
    if (errorCandidatas) {
      throw new Error(`No se pudieron listar las solicitudes: ${errorCandidatas.message}`);
    }

    const candidatas = (filas ?? []) as unknown as {
      family_user_id: string;
      users: { clerk_id: string };
    }[];
    if (candidatas.length === 0) {
      // Sin datos no hay nada que comprobar; mejor decirlo que fingir que pasó.
      expect.unreachable("No hay solicitudes con una familia que tenga cuenta de Clerk");
    }

    const elegida = candidatas[0]!;
    const { count: propias } = await admin
      .from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("family_user_id", elegida.family_user_id);

    const { count: totales } = await admin
      .from("service_requests")
      .select("id", { count: "exact", head: true });

    const cliente = comoUsuario(await tokenDe(elegida.users.clerk_id));
    const { data: vistas, error } = await cliente.from("service_requests").select("id");

    expect(error, error ? `${error.code}: ${error.message}` : undefined).toBeNull();
    expect(vistas?.length).toBe(propias);

    // El arreglo no debe haber abierto lo ajeno: si la familia ve el
    // total, la política dejó de filtrar.
    if ((totales ?? 0) > (propias ?? 0)) {
      expect(vistas?.length).toBeLessThan(totales!);
    }
  }, 30000);
});
