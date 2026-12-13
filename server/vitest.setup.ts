// Valores dummy para que env.ts (validado al importar cualquier módulo
// del server) no aborte el proceso de test por falta de configuración
// real. Ningún test de la suite normal debe depender de credenciales
// reales — todo lo que toca Supabase/Clerk de verdad se mockea
// explícitamente en cada test.
//
// EXCEPCIÓN: la suite de integración remota (RUN_REMOTE_INTEGRATION=true)
// existe justamente para pegar contra Supabase y Clerk reales. Antes
// este archivo pisaba las credenciales SIEMPRE, así que esos tests
// corrían contra "dummy-service-role-key": las consultas volvían vacías
// y el test fallaba con un error que no tenía nada que ver con lo que
// estaba probando. Por eso, con la bandera puesta, el entorno se deja
// tal como venga y es `integrationGuard.requireIntegrationEnv()` quien
// valida que las variables reales estén.
//
// La propiedad de seguridad se mantiene intacta: SIN la bandera, nada
// real entra jamás al proceso de test.
const integracionRemota = process.env.RUN_REMOTE_INTEGRATION === "true";

process.env.NODE_ENV = "test";
process.env.PORT = "4000";

if (!integracionRemota) {
  process.env.CLERK_SECRET_KEY = "sk_test_dummy";
  process.env.CLERK_PUBLISHABLE_KEY = "pk_test_dummy";
  process.env.CLERK_WEBHOOK_SIGNING_SECRET = "whsec_dummy";
  process.env.SUPABASE_URL = "https://dummy.supabase.co";
  process.env.SUPABASE_ANON_KEY = "dummy-anon-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "dummy-service-role-key";
  process.env.RESEND_API_KEY = "re_dummy";
  process.env.CORS_ALLOWED_ORIGINS = "http://localhost:3000";
}

// Con la bandera puesta, lo único que se rellena es lo que no afecta a
// ninguna credencial y que env.ts igual exige para arrancar.
if (integracionRemota) {
  process.env.CORS_ALLOWED_ORIGINS ??= "http://localhost:3000";
}
