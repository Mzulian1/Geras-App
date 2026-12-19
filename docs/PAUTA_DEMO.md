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

| Bloque | Minuto aprox. | Qué se ve |
|---|---|---|
| 1 | 0:00 – 1:00 | **App Familia** — buscar y comparar profesionales |
| 2 | 1:00 – 2:40 | **App Familia** — agendar y pagar la atención |
| 3 | 2:40 – 3:30 | **App Profesional** — recibir y aceptar la reserva |
| 4 | 3:30 – 4:30 | **App Profesional** — iniciar y finalizar la atención |
| 5 | 4:30 – 5:30 | **App Familia** — confirmar que la atención ocurrió |
| 6 | 5:30 – 6:10 | **App Familia** — evaluar al profesional |
| 7 | 6:10 – 6:40 | **Panel Admin** — la operación de hoy |
| 8 | 6:40 – 7:30 | **Panel Admin** — dar de alta a un profesional |
| 9 | 7:30 – 8:05 | **Panel Admin** — supervisar y cerrar el ciclo |

Entre el bloque 3 y el 4 hay un **corte**: la base de datos no deja iniciar una atención antes de
su hora agendada (`RESERVA_AUN_NO_COMIENZA`, migración 022), así que en la grabación real hubo una
espera de reloj. Como el video es mudo, el corte no se nota. **Si alguien pregunta**, la respuesta
es exactamente esa: es una regla del sistema, no un truco de edición.

## 2. Qué decir en cada bloque

### 1 · App Familia — buscar y comparar

> "Geras son tres aplicaciones sobre una misma base de datos. Esta es la de las familias. Busca
> por comuna y por tipo de servicio, y solo muestra profesionales **aprobados, activos y con
> servicios publicados** — hoy, catorce."

Señalar: los filtros por chips (cobertura, precio, disponibilidad, evaluación) en vez de seis
filtros abiertos a la vez, y la foto real o el ícono de respaldo en cada tarjeta.

### 2 · App Familia — agendar y pagar

> "Al elegir el servicio se habilita la reserva. El calendario **no es un adorno**: pregunta al
> servidor qué horas tiene libres este profesional, cruzando su disponibilidad semanal con las
> reservas que ya tiene. Las horas ocupadas no aparecen."

En la pantalla de pago, detenerse en tres cosas:

1. El banner **MODO SIMULACIÓN** — el proveedor de pago activo es un simulador.
2. El desglose con la **comisión de Geras**, ya incluida en el precio, que no se suma al total.
3. Que el monto **lo calcula el servidor**, no la pantalla.

> "El precio queda congelado al reservar. El pago queda registrado y se libera al profesional
> recién cuando la familia confirma que la atención ocurrió."

No decir que el dinero "queda retenido en una cuenta": el proveedor es un simulador y las
pantallas dicen que no se retiene nada.

### 3 · App Profesional — recibir y aceptar

> "Del otro lado aparece al instante, en **Pendientes**, con el estado *Pago recibido*. El
> profesional acepta o rechaza; no es una asignación automática."

Después: **Aceptar** → *Confirmada* → **Voy en camino** → *En camino*. Cada cambio queda escrito
en `booking_status_history` con su hora.

### 4 · App Profesional — iniciar y finalizar

> "Llegada la hora, el profesional inicia la atención y la finaliza. Fíjense en que al terminar
> **no le queda ningún botón**: queda *Por confirmar*. El profesional no cierra la atención por su
> cuenta."

### 5 · App Familia — confirmar

> "Quien cierra es quien recibió la atención. Al confirmar, la reserva queda *Completada* y **eso**
> es lo que libera el pago."

### 6 · App Familia — evaluar

Cinco estrellas y un comentario breve.

### 7 · Panel Admin — la operación de hoy

> "Y acá es donde todo se ve junto. Cuatro indicadores, reservas por semana, solicitudes
> pendientes y la actividad reciente — incluida la reserva que acaban de ver nacer."

### 8 · Panel Admin — dar de alta a un profesional

**Tomás Rivas Soto**, *Pendiente*, con 3 documentos.

> "Así entra alguien nuevo al marketplace. Su ficha completa: profesión, experiencia, comuna,
> servicios con precio y el aviso de si está dentro del rango sugerido, cobertura y
> disponibilidad. Los documentos viven en un repositorio **privado**: se abren con un enlace
> firmado que caduca, y el acceso directo está bloqueado."

**Aprobar perfil** → nota interna → **Confirmar** → *Aprobado*. Desde ese momento es visible para
las familias.

### 9 · Panel Admin — supervisar y cerrar

> "La reserva completa, con familia, profesional, servicio, precio y comisión, y su historial de
> estados. Y la evaluación del profesional, que subió sola con la reseña recién dejada. El ciclo
> cerró: la familia reservó y pagó, el profesional atendió, la familia confirmó y evaluó, y la
> administración lo vio todo."

---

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
