# Pauta de presentación — GERAS

Guion para demostrar las tres aplicaciones conectadas: Familia, Profesional y Panel Admin.
Verificado contra staging el **2026-11-21** con una prueba de punta a punta real.

> Entorno de **staging** con datos sintéticos y **pago simulado**. Nada de lo que se muestre
> mueve dinero.

---

## 1. ¿Está funcional? Sí, con una salvedad

Se ejecutó el ciclo completo contra la API real, con sesiones reales de los tres roles:
**20 de 21 comprobaciones en verde.**

| Qué se probó | Resultado |
|---|---|
| Ingreso y rol de los tres perfiles | ✅ |
| Familia busca y encuentra kinesiólogos | ✅ 14 profesionales visibles, 3 kinesiólogos |
| Familia crea la reserva | ✅ |
| Pago simulado | ✅ queda "retenido" y luego se libera |
| El profesional ve la reserva | ✅ |
| Acepta → en camino → inicia → termina | ✅ |
| La familia confirma y evalúa | ✅ reseña 5★ |
| Reputación del profesional | ✅ recalculada sola a 5,00 |
| Historial de estados | ✅ 6 transiciones, **todas con su responsable** |
| Panel Admin: lista de reservas | ✅ con precio, comisión y estado |
| Una familia no entra a lo administrativo | ✅ 403 |
| KPI del tablero del Panel Admin | ✅ **corregido el 2026-12-13** |

### Sobre los KPI del tablero

Hasta el 13 de diciembre los cuatro recuadros del tablero salían **en blanco**, por una
dependencia circular entre dos reglas de seguridad de la base. **Ya está corregido**
(migración 034) y el tablero muestra sus números.

Junto con eso volvieron dos cosas que también estaban caídas por la misma causa: la pestaña
**Solicitudes** (en Familia y en Admin) y las **Oportunidades** del profesional.

Queda cubierto con una prueba de regresión que comprueba, además de que la lectura funcione,
que **cada quien siga viendo solo lo suyo** — el arreglo no abrió datos ajenos.

---

## 2. Antes de grabar

- [ ] **Despertar la API**: abrir `https://geras-api-staging.onrender.com/health` y esperar a
      que responda. En frío tarda **hasta un minuto**. Si no se hace, la primera pantalla de la
      demo parecerá colgada.
- [ ] Abrir las tres apps en pestañas separadas y **cerrar sesión** en todas.
- [ ] Tener a mano las credenciales y el código de verificación (ver §4).
- [ ] Ocultar de pantalla el gestor de contraseñas y cualquier credencial.
- [ ] Decidir la hora de la reserva según la regla de §5.

---

## 3. Las tres direcciones

| App | URL |
|---|---|
| Familia | `geras-familia-git-deploy-geras-staging-soluciones-mayores.vercel.app` |
| Profesional | `geras-profesional-git-deploy-geras-staging-soluciones-mayores.vercel.app` |
| Panel Admin | `geras-app-admin-panel-git-deploy-gera-dcd5d1-soluciones-mayores.vercel.app` |

## 4. Las tres cuentas

| Perfil | Correo |
|---|---|
| Familia | `qa.familia.e2e+clerk_test@example.com` |
| Profesional | `qa.prof.e2e+clerk_test@example.com` |
| Admin | `qa.geras.admin+clerk_test@example.com` |

**Las contraseñas no van en el repositorio.** Están en `.env.qa-staging.local`, que está
ignorado por git.

**Si pide un código de 6 dígitos para entrar, es `424242`.** No llega ningún correo: son
direcciones de prueba del proveedor de identidad y el código es fijo. Pasa una sola vez por
navegador, la primera vez que se entra desde ese equipo.

---

## 5. Dos reglas del sistema que condicionan el guion

Conviene conocerlas antes de armar la toma, porque no se pueden saltar.

**1. No se puede "iniciar la atención" antes de la hora agendada.** El servidor lo rechaza.
→ **La reserva de la demo debe ser de un horario de HOY que ya haya pasado.**

El profesional de la demo atiende en estos bloques:

| Día | Bloque |
|---|---|
| Lunes | 09:00–13:00 |
| Martes | 08:00–09:00 |
| Miércoles | 09:00–13:00 |
| **Jueves** | **07:00–21:30** ← el más cómodo para grabar |
| Viernes | 07:30–09:00 |
| Sábado | 07:30–09:00 |
| Domingo | 08:00–10:00 |

Si se graba un jueves, se puede reservar casi cualquier hora anterior del mismo día. Los otros
días obligan a grabar después del bloque de la mañana.

**2. Quien marca la atención como completada es la FAMILIA, no el profesional.** El profesional
termina el servicio; la familia confirma que se prestó. Es a propósito: protege a la familia y
es lo que libera el pago. → El guion vuelve a la app Familia antes de cerrar.

---

## 6. Guion por escenas

### Escena 1 · Panel Admin — el punto de partida (1 min)

**Pantalla:** Inicio del Panel Admin.

Partir por los cuatro KPI de arriba —profesionales aprobados, solicitudes pendientes, reservas
activas y residencias publicadas—, que resumen la operación de un vistazo. Seguir con el
gráfico *Reservas por semana* y la tabla *Actividad reciente*. Ir a **Profesionales**: se ve el
catálogo con profesión, comuna, estado de verificación, documentos pendientes y evaluación.

> Conviene volver a este tablero en la escena 6: los números habrán cambiado con la reserva
> que se haga en vivo, y ese contraste es lo que demuestra que las tres apps comparten una
> misma base.

> Qué decir: "Geras tiene tres aplicaciones conectadas a una misma base. Esta es la vista de
> administración: desde acá se aprueba a los profesionales y se supervisa la operación."

### Escena 2 · App Familia — búsqueda (1–2 min)

**Pantalla:** Inicio → Explorar → Profesionales.

Buscar **kinesiología**. Aparecen varios profesionales comparables, con evaluación, precio
desde y próxima disponibilidad. Abrir el perfil de **QA Profesional Prueba**.

> Qué decir: "La familia compara profesionales verificados. Solo aparecen los aprobados,
> activos y con servicios publicados."

### Escena 3 · App Familia — agenda y pago (2 min)

**Pantalla:** perfil del profesional → *Reservar atención*.

1. Elegir el servicio **Kinesiología domiciliaria** ($25.000, 60 min).
2. Elegir comuna **Maipú** o **La Florida** (son las que cubre).
3. Elegir la fecha y la hora según §5.
4. Revisar el resumen y confirmar.
5. En la pantalla de pago aparece el banner **"MODO SIMULACIÓN"** — mencionarlo.

> Qué decir: "El precio queda congelado al momento de reservar. El pago es un simulador: el
> dinero queda retenido y solo se libera cuando la familia confirma que la atención ocurrió."

### Escena 4 · App Profesional — la gestión (2 min)

**Pantalla:** cerrar sesión en Familia, entrar como profesional. Inicio → Reservas.

La reserva ya está ahí. Recorrer los estados **de a uno**, mostrando que cada paso cambia lo
que ve la familia:

1. **Aceptar** → Confirmada
2. **En camino**
3. **Iniciar atención** → En curso
4. **Terminar servicio**

> Qué decir: "Cada cambio queda registrado con quién lo hizo y cuándo. El profesional no puede
> dar por cerrada la atención: eso lo confirma la familia."

### Escena 5 · App Familia — cierre y evaluación (1 min)

**Pantalla:** volver a Familia → Actividad.

La reserva aparece esperando confirmación. **Confirmar la atención** → queda *Completada* y el
pago se libera. Después, **Dejar reseña** con nota 5.

### Escena 6 · Panel Admin — la trazabilidad (1–2 min)

**Pantalla:** Panel Admin → **Reservas**.

La reserva aparece **Completada**, con familia, profesional, servicio, precio ($25.000) y
**comisión de Geras** ($2.500). Abrirla para mostrar el historial de estados completo.

Cerrar en **Profesionales**: la evaluación del profesional subió sola con la reseña recién
dejada.

> Qué decir: "El ciclo cerró: la familia reservó y pagó, el profesional atendió, la familia
> confirmó y evaluó, y la administración ve todo el recorrido con su responsable en cada paso."

---

## 7. Qué NO mostrar

- Credenciales en pantalla.
- La pantalla de pago sin mencionar que es un **simulador**: decirlo en voz alta evita que
  alguien entienda que hay dinero real de por medio.

## 8. Plan B si algo falla en vivo

| Síntoma | Qué hacer |
|---|---|
| La primera pantalla queda cargando | Es el arranque en frío. Esperar hasta un minuto; no recargar en bucle. |
| Pide un código al entrar | Es `424242`. No es que la contraseña esté mal. |
| "Iniciar atención" da error | La hora agendada todavía no llega (§5). Reservar un horario anterior. |
| El horario aparece ocupado | Quedó una reserva a medias de un ensayo. Usar otra hora del mismo bloque. |

## 9. Evidencia de la prueba

Reserva usada para validar: `192264ba-f676-4a28-a19c-e3ea38134b31`.

```
paid_awaiting_confirmation → confirmed → en_route → in_progress
                           → professional_completed → completed
```

6 transiciones, todas con responsable. Pago `released` de $25.000 por el proveedor `mock`.
Reseña 5★. Reputación del profesional recalculada automáticamente a 5,00.
