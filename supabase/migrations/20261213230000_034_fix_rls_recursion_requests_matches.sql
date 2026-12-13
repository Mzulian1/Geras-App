-- ============================================================
-- CORTA LA RECURSIÓN DE RLS ENTRE service_requests Y matches
--
-- Síntoma: el tablero del Panel Admin mostraba sus cuatro KPI en
-- blanco. No era falta de datos — cualquier lectura de
-- `admin_metrics_view`, `service_requests` o `matches` moría con:
--
--   42P17: infinite recursion detected in policy for relation
--          "service_requests"
--
-- y le pasaba a los TRES roles por igual, no solo al administrador.
--
-- Causa: dos políticas se consultaban mutuamente.
--
--   service_requests_select_matched_professional
--     -> leía `matches` para saber si el profesional fue derivado
--   matches_select_family
--     -> leía `service_requests` para saber si la solicitud es de esa familia
--
-- Leer una disparaba la política de la otra, que volvía a disparar la
-- primera. Postgres detecta el ciclo y aborta la consulta entera. Como
-- `admin_metrics_view` cuenta `service_requests`, se llevaba puesto
-- todo el tablero, incluidos los KPI que nada tienen que ver con
-- solicitudes.
--
-- Arreglo: las dos búsquedas cruzadas pasan a resolverse dentro de
-- funciones `SECURITY DEFINER`, que corren como el dueño de las tablas
-- (`postgres`) y por lo tanto no vuelven a evaluar RLS. Es exactamente
-- el mismo recurso que ya usaban `auth_user_id()` y `auth_user_role()`
-- desde la migración 017; acá solo se aplica a los dos casos que
-- faltaban.
--
-- QUIÉN VE QUÉ NO CAMBIA. Las condiciones son las mismas, escritas en
-- otro lugar:
--   - la familia sigue viendo solo sus propias solicitudes y los
--     matches de esas solicitudes;
--   - el profesional sigue viendo solo las solicitudes a las que fue
--     derivado y sus propios matches;
--   - el administrador sigue viéndolo todo.
-- Esta migración NO relaja ningún permiso: si lo hiciera, el arreglo
-- estaría mal.
--
-- Nota sobre `SECURITY DEFINER`: funciona acá porque las tablas son de
-- `postgres` y NO tienen FORCE ROW LEVEL SECURITY. Si alguna vez se
-- fuerza RLS sobre ellas, estas funciones dejarán de saltársela y la
-- recursión volverá — ese es el supuesto que sostiene el arreglo.
-- ============================================================

-- ------------------------------------------------------------
-- 1. ¿La solicitud fue derivada al profesional que consulta?
--
-- Reemplaza el EXISTS sobre `matches` que vivía dentro de la política
-- de service_requests. Devuelve solo un booleano sobre el usuario
-- actual: no expone ninguna fila que la política no fuera a permitir.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.request_matches_current_professional(p_request_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
      FROM public.matches m
      JOIN public.professional_profiles pp ON pp.id = m.professional_id
     WHERE m.request_id = p_request_id
       AND pp.user_id = public.auth_user_id()
  );
$function$;

-- ------------------------------------------------------------
-- 2. ¿La solicitud pertenece a la familia que consulta?
--
-- Reemplaza el EXISTS sobre `service_requests` que vivía dentro de la
-- política de matches.
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.request_owned_by_current_family(p_request_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $function$
  SELECT EXISTS (
    SELECT 1
      FROM public.service_requests sr
     WHERE sr.id = p_request_id
       AND sr.family_user_id = public.auth_user_id()
  );
$function$;

-- ------------------------------------------------------------
-- 3. Las dos políticas, reescritas sobre las funciones.
--
-- Mismo alcance que antes; lo único que cambia es que la búsqueda
-- cruzada ya no vuelve a entrar al motor de RLS.
-- ------------------------------------------------------------
DROP POLICY IF EXISTS service_requests_select_matched_professional ON public.service_requests;
CREATE POLICY service_requests_select_matched_professional
  ON public.service_requests
  FOR SELECT
  USING (public.request_matches_current_professional(id));

DROP POLICY IF EXISTS matches_select_family ON public.matches;
CREATE POLICY matches_select_family
  ON public.matches
  FOR SELECT
  USING (public.request_owned_by_current_family(request_id));
