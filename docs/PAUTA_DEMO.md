# Guion de grabación — video demo de GERAS (8 minutos)

Para la demostración del **22 de diciembre de 2026**.
Recorrido verificado por interfaz, de punta a punta, el 19 de diciembre.

> Entorno de **staging**, datos sintéticos y **pago simulado**. Nada mueve dinero.

---

## 1. Antes de apretar grabar

- [ ] **Despertar la API**: abrir `https://geras-api-staging.onrender.com/health` y esperar la
      respuesta. En frío tarda **hasta un minuto**. Sin esto, la primera pantalla parece colgada.
- [ ] Abrir las tres apps en pestañas separadas y **cerrar sesión** en todas.
- [ ] Entrar una vez con cada cuenta **antes de grabar**: la primera vez pide un código
      (`424242`) y conviene que eso quede fuera del video.
- [ ] Ocultar el gestor de contraseñas.
- [ ] Verificar que **Tomás Rivas Soto** aparece *Pendiente* en el Panel Admin.

### Las tres cuentas

| Perfil | Correo |
|---|---|
| Familia | `qa.familia.e2e+clerk_test@example.com` |
| Profesional (la reserva) | `qa.prof.e2e+clerk_test@example.com` |
| Admin | `qa.geras.admin+clerk_test@example.com` |

Las contraseñas están en `.env.qa-staging.local`, fuera del repositorio.
**Tomás Rivas Soto** (`qa.prof.nuevo+clerk_test@example.com`) es el profesional que se aprueba
en cámara; no hace falta entrar con él.

### La única regla que condiciona la toma

**No se puede "Iniciar servicio" antes de la hora agendada.** El calendario, además, solo ofrece
horas futuras: lo más cercano es la media hora siguiente.

Por eso el orden del guion **no es casual**: la reserva se hace temprano y el bloque de
supervisión en el Panel Admin ocupa justo la espera. Cuando se vuelve al profesional, la hora ya
llegó.

---

## 2. El guion, bloque por bloque

### 0:00 – 0:45 · Panel Admin — el punto de partida

**Pantalla:** Inicio.

Mostrar los cuatro KPI (profesionales aprobados, solicitudes pendientes, reservas activas,
residencias publicadas) y el gráfico *Reservas por semana*.

> "Geras son tres aplicaciones sobre una misma base: las familias, los profesionales y la
> administración. Esto es lo que está pasando hoy en la plataforma."

### 0:45 – 2:15 · Panel Admin — dar de alta a un profesional

**Pantalla:** Profesionales → **Tomás Rivas Soto** (*Pendiente*, 3 documentos).

1. Abrir su ficha: profesión, experiencia, comuna, servicios con precio y el aviso *dentro del
   rango sugerido*, cobertura y disponibilidad.
2. En **Documentos de verificación**, pulsar **Ver archivo** → se abre en una pestaña nueva con
   una **URL firmada temporal**. Volver.
3. **Aprobar perfil** → escribir una nota interna → **Confirmar**.
4. El estado pasa a **Aprobado**.

> "Los documentos viven en un repositorio privado: solo se abren con un enlace firmado que
> caduca. Al aprobar, el profesional queda visible para las familias y la decisión queda
> registrada."

### 2:15 – 3:45 · App Familia — buscar y elegir

**Pantalla:** Inicio → **Explorar** → **Profesionales**.

1. Filtrar por **Kinesiología domiciliaria** → quedan **3 profesionales comparables**.
2. Abrir el perfil de **QA Profesional Prueba**: verificado, evaluación, precio, comunas,
   disponibilidad.

> "La familia compara profesionales verificados. Solo aparecen los aprobados, activos y con
> servicios publicados."

### 3:45 – 5:00 · App Familia — agendar y pagar

1. Elegir el servicio **Kinesiología domiciliaria** *(el botón de reservar se habilita recién al
   elegirlo)*.
2. **Reservar atención** → comuna **Maipú** → calendario → **la hora más cercana disponible**.
3. Resumen de la reserva → **Continuar al pago**.
4. Pantalla de pago: señalar el banner **MODO SIMULACIÓN**, el desglose y la **comisión de Geras**.
5. **Confirmar reserva**.

> "El precio queda congelado al reservar. El pago es un simulador: el dinero queda retenido y
> solo se libera cuando la familia confirma que la atención ocurrió."

### 5:00 – 5:45 · App Profesional — recibir y aceptar

**Pantalla:** Reservas → **Pendientes**.

La reserva está ahí, con el estado **Pago recibido**.

1. **Aceptar** → pasa a *Confirmada*.
2. **Voy en camino** → confirmar.

> "Del lado del profesional aparece al instante. Cada cambio queda registrado con su hora."

### 5:45 – 6:45 · Panel Admin — supervisar en vivo

**Pantalla:** Reservas.

La reserva aparece **en curso**, con familia, profesional, servicio, precio y **comisión**.
Abrirla para mostrar el **historial de estados**.

> "Desde administración se ve la operación en tiempo real, con el recorrido completo de cada
> reserva."

*(Este bloque es el que deja pasar el tiempo hasta la hora agendada.)*

### 6:45 – 7:30 · App Profesional → App Familia — cerrar la atención

1. Profesional: **Iniciar servicio** → **Finalizar servicio**. Queda *Por confirmar* y **sin más
   botones**.
2. Familia → **Actividad**: **Confirmar la atención** → queda *Completada* y **se libera el pago**.
3. **Dejar reseña** con nota 5.

> "El profesional no cierra la atención por su cuenta: la confirma quien la recibió, y eso es lo
> que libera el pago."

### 7:30 – 8:00 · Panel Admin — el cierre

Volver al **Inicio**: los KPI cambiaron. En **Profesionales**, la evaluación subió sola con la
reseña recién dejada.

> "El ciclo cerró: la familia reservó y pagó, el profesional atendió, la familia confirmó y
> evaluó, y la administración lo vio todo."

---

## 3. Qué no mostrar

- **Credenciales** en pantalla.
- **El onboarding del profesional**: al guardar la profesión vuelve al paso 1 con los campos en
  blanco. Los datos **sí se guardan**, pero en cámara parece lo contrario. Por eso el guion
  muestra a Tomás ya enviado, no su registro en vivo.

## 4. Si algo falla en vivo

| Síntoma | Qué hacer |
|---|---|
| La primera pantalla queda cargando | Arranque en frío. Esperar hasta un minuto; no recargar en bucle. |
| Pide un código | Es `424242`. No es que la contraseña esté mal. |
| "Iniciar servicio" da error | La hora agendada todavía no llega. Seguir con el bloque de Admin y volver. |
| El horario aparece ocupado | Quedó una reserva a medias de un ensayo. Elegir la media hora siguiente. |

## 5. Estado verificado el 19 de diciembre

Recorrido completo **por interfaz**, no por API:

```
paid_awaiting_confirmation → confirmed → en_route → in_progress → professional_completed
```

Pago retenido hasta la confirmación de la familia. Documentos en bucket privado con URL firmada
y acceso directo bloqueado. Aprobación de profesional con nota registrada.

**Corregido ese mismo día:** el profesional no podía aceptar una reserva pagada — aparecía en
"Finalizadas" y sin botones. Ahora llega a **Pendientes** con *Aceptar* y *Rechazar*.

**También corregido:** el detalle de la reserva se contradecía —decía "Pago recibido" arriba y
"coordina el pago con el profesional" abajo— y mostraba *"Para —"* y *"Comuna —"* vacíos. Ahora el
texto sale del pago real y esa pantalla **sí se puede mostrar** en cámara.

**Pendiente conocido:** la bitácora guarda la nota de cada decisión pero no quién la tomó
(muestra "por sistema").
