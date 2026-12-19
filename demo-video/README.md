# Video de respaldo de la demostración

Grabado el **19 de diciembre de 2026** contra el ambiente de **staging**, para la presentación
del Proyecto de Título del **22 de diciembre**.

| Archivo | Duración | Para qué |
|---|---|---|
| `GERAS-recorrido-8min.mp4` | 8:08 | El largo pedido para la presentación (mismo recorrido a 1,25×) |
| `GERAS-recorrido-completo.mp4` | 10:10 | El original, a velocidad normal |

1280×720, H.264, **sin audio**. Diez bloques, cada uno con un rótulo.

## Qué muestra

El ciclo completo, de punta a punta, con las tres aplicaciones conectadas:

1. Panel Admin — la operación de hoy
2. Panel Admin — dar de alta a un profesional (documentos con URL firmada + nota interna)
3. App Familia — buscar y comparar profesionales
4. App Familia — agendar y pagar
5. App Profesional — recibir y aceptar la reserva
6. Panel Admin — supervisar la atención en curso
7. App Profesional — iniciar y finalizar la atención
8. App Familia — confirmar que la atención ocurrió
9. App Familia — evaluar al profesional
10. Panel Admin — el ciclo cerrado

No es una maqueta: cada paso movió datos reales en staging. El recorrido que quedó registrado en
`booking_status_history` fue

```
paid_awaiting_confirmation → confirmed → en_route → in_progress → professional_completed → completed
```

con el pago liberado y una reseña de 5 estrellas.

## Por qué el Panel Admin aparece en el medio

No es un orden caprichoso. La base de datos no deja iniciar una atención antes de su hora
(`RESERVA_AUN_NO_COMIENZA`) y el calendario solo ofrece horas futuras. Entonces la reserva se hace
temprano y el bloque de supervisión ocupa la espera; cuando se vuelve al profesional, la hora ya
llegó. La espera real —unos 9 minutos— quedó fuera de la grabación.

Contado en el orden intuitivo, la grabación se queda esperando en silencio. Lo mismo vale para la
grabación en vivo: ver `docs/PAUTA_DEMO.md`.

## Limitaciones

- **Sin voz y sin cursor visible.** Es un respaldo por si el 22 falla la conexión o Render está
  frío, no el video definitivo. También sirve para reproducirlo en silencio y narrar encima.
- Las aplicaciones móviles se ven **encuadradas a 480 px**: es `MobileWebFrame` (`packages/ui`),
  el encuadre que el propio diseño aplica en pantallas anchas. No es un recorte de la grabación.
- Los datos son sintéticos (`QA`, `@qa-geras.cl`, direcciones de prueba de Clerk) y el pago es el
  simulador: las pantallas lo dicen con el aviso **MODO SIMULACIÓN**.

## Cómo se regenera

Se grabó con Playwright (video nativo) y se montó con ffmpeg, ambos instalados fuera del
monorepo para no tocar sus dependencias. Los guiones de grabación no se guardaron acá porque
dependen de ids de datos QA que cambian; rehacerlo exige volver a escribirlos.
