# Pauta de la demostración de GERAS

Para la presentación del **22 de diciembre de 2026**.

El video **`demo-video/GERAS-recorrido-8min.mp4`** es la demostración. Se reproduce en silencio y
se narra encima: no tiene audio ni cursor visible, justamente para que la voz sea la del expositor
y no dependa de la conexión ni del arranque en frío de Render.

> Entorno de **staging**, datos sintéticos y **pago simulado**. Nada mueve dinero real.

---

## 1. El orden del recorrido

Nueve bloques, cada uno rotulado en pantalla. Sigue el orden del relato: primero la familia,
después el profesional, y la administración al final, que es donde se ve todo junto.

| Bloque | Tiempo | Qué se ve |
|---|---|---|
| 1 | 0:00 – 0:45 | **App Familia** — buscar y comparar profesionales |
| 2 | 0:45 – 2:30 | **App Familia** — agendar y pagar la atención |
| 3 | 2:30 – 3:46 | **App Profesional** — recibir y aceptar la reserva |
| 4 | 3:46 – 4:47 | **App Profesional** — iniciar y finalizar la atención |
| 5 | 4:47 – 5:39 | **App Familia** — confirmar que la atención ocurrió |
| 6 | 5:39 – 6:23 | **App Familia** — evaluar al profesional |
| 7 | 6:23 – 6:48 | **Panel Admin** — la operación de hoy |
| 8 | 6:48 – 7:34 | **Panel Admin** — dar de alta a un profesional |
| 9 | 7:34 – 8:06 | **Panel Admin** — supervisar y cerrar el ciclo |

Tiempos medidos sobre el montaje, no estimados. Cada bloque abre con una tarjeta de 2 segundos.

Entre el bloque 3 y el 4 hay un **corte**: la base de datos no deja iniciar una atención antes de
su hora agendada (`RESERVA_AUN_NO_COMIENZA`, migración 022), así que en la grabación real hubo una
espera de reloj. Como el video es mudo, el corte no se nota. **Si alguien pregunta**, la respuesta
es exactamente esa: es una regla del sistema, no un truco de edición.

## 2. Qué decir en cada bloque

El texto a leer, medido para la ventana de cada bloque, está en
**[`GUION_DEMO.md`](./GUION_DEMO.md)**. Incluye la apertura antes de apretar play, el cierre al
terminar, y las señales de en qué segundo cambiar de párrafo.

## 3. Si se decide mostrarlo en vivo

El video es la demostración, pero las tres apps están publicadas y funcionando. Para tocarlas en
vivo —antes, después, o si alguien lo pide— esto es lo que hay que saber.

### Antes de empezar

- [ ] **Despertar la API**: abrir `https://geras-api-staging.onrender.com/health` y esperar la
      respuesta. En frío tarda **hasta un minuto**.
- [ ] Entrar una vez con cada cuenta **antes** de la presentación: la primera vez pide un código
      (`424242`).
- [ ] Ocultar el gestor de contraseñas.
- [ ] Verificar que **Tomás Rivas Soto** aparece *Pendiente* en el Panel Admin.

| Perfil | Correo |
|---|---|
| Familia | `qa.familia.e2e+clerk_test@example.com` |
| Profesional (la reserva) | `qa.prof.e2e+clerk_test@example.com` |
| Admin | `qa.geras.admin+clerk_test@example.com` |

Las contraseñas están en `.env.qa-staging.local`, fuera del repositorio. Tomás
(`qa.prof.nuevo+clerk_test@example.com`) se aprueba en cámara; no hace falta entrar con él.

### La espera, en vivo, no se puede cortar

En vivo no hay montaje: entre aceptar la reserva y poder iniciarla hay que esperar hasta la hora
agendada. Dos salidas, y conviene elegir una **antes**:

1. **Dejar la reserva hecha de antemano**, con hora dentro de la franja de la presentación. Se
   llega al bloque 4 y la hora ya pasó. Es la opción segura.
2. **Mover el bloque 8** (el alta de Tomás) a ese hueco. Rellena la espera con algo que sí avanza
   el relato. Es lo que hacía la versión anterior del video.

El bloque 8 es independiente del resto —Tomás no es el profesional de la reserva— así que se puede
contar en cualquier momento sin romper nada.

### Si algo falla

| Síntoma | Qué hacer |
|---|---|
| La primera pantalla queda cargando | Arranque en frío. Esperar hasta un minuto; no recargar en bucle. |
| Pide un código | Es `424242`. No es que la contraseña esté mal. |
| "Iniciar servicio" da error | La hora agendada todavía no llega. Contar el bloque del alta y volver. |
| El horario aparece ocupado | Quedó una reserva a medias de un ensayo. Elegir la media hora siguiente. |
| No hay horarios ese día | El profesional no tiene disponibilidad en ese día de la semana. Es real, no una falla. |

---

## 4. Qué no mostrar

- **Credenciales** en pantalla.
- **El onboarding del profesional**: al guardar la profesión vuelve al paso 1 con los campos en
  blanco. Los datos **sí se guardan**, pero en cámara parece lo contrario. Por eso se muestra a
  Tomás ya enviado, no su registro en vivo.

## 5. Estado verificado

El recorrido del video ocurrió **por interfaz**, no por API, el 19 de diciembre, y dejó este
rastro en `booking_status_history`:

```
paid_awaiting_confirmation → confirmed → en_route → in_progress → professional_completed → completed
```

con el pago liberado y una reseña de 5 estrellas. Documentos en bucket privado con URL firmada y
acceso directo bloqueado. Aprobación de profesional con nota registrada.

**Corregido el 19 de diciembre:** el profesional no podía aceptar una reserva pagada — aparecía en
"Finalizadas" y sin botones. Ahora llega a **Pendientes** con *Aceptar* y *Rechazar*.

**También corregido:** el detalle de la reserva se contradecía —decía "Pago recibido" arriba y
"coordina el pago con el profesional" abajo— y mostraba *"Para —"* y *"Comuna —"* vacíos. Ahora el
texto sale del pago real y esa pantalla **sí se puede mostrar** en cámara.

**Pendiente conocido:** la bitácora guarda la nota de cada decisión pero no quién la tomó
(muestra "por sistema").
