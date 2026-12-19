# Video demo de GERAS

Grabado el **19 de diciembre de 2026** contra el ambiente de **staging**, para la presentación del
Proyecto de Título del **22 de diciembre**. Es **la** demostración: se reproduce en silencio y se
narra encima. El guion de narración, con los tiempos de cada bloque, está en
[`../docs/GUION_DEMO.md`](../docs/GUION_DEMO.md); la preparación del equipo, en
[`../docs/PAUTA_DEMO.md`](../docs/PAUTA_DEMO.md).

| Archivo | Duración | Para qué |
|---|---|---|
| `GERAS-recorrido-8min.mp4` | 8:06 | El de la presentación (mismo recorrido a 1,25×) |
| `GERAS-recorrido-completo.mp4` | 10:08 | El original, a velocidad normal |

1280×720, H.264, **sin audio**. Nueve bloques, cada uno con un rótulo en pantalla.

## Qué muestra

El ciclo completo, de punta a punta, con las tres aplicaciones conectadas. El orden es el del
relato: primero la familia, después el profesional, y la administración al final, que es donde se
ve todo junto.

1. App Familia — buscar y comparar profesionales
2. App Familia — agendar y pagar la atención
3. App Profesional — recibir y aceptar la reserva
4. App Profesional — iniciar y finalizar la atención
5. App Familia — confirmar que la atención ocurrió
6. App Familia — evaluar al profesional
7. Panel Admin — la operación de hoy
8. Panel Admin — dar de alta a un profesional (documentos con URL firmada + nota interna)
9. Panel Admin — supervisar y cerrar el ciclo

No es una maqueta: cada paso movió datos reales en staging. El recorrido que quedó registrado en
`booking_status_history` para la reserva `a53092a9` fue

```
paid_awaiting_confirmation → confirmed → en_route → in_progress → professional_completed → completed
```

con el pago liberado y una reseña de 5 estrellas que subió el promedio del profesional.

## El corte entre el bloque 3 y el 4

La base de datos no deja iniciar una atención antes de su hora agendada
(`RESERVA_AUN_NO_COMIENZA`, migración 022), y el calendario solo ofrece horas futuras. Entre
aceptar la reserva y poder iniciarla hubo, por diseño, una espera de reloj: 25 minutos. Esa espera
**está cortada**; como el video es mudo, el corte no se nota.

Si alguien pregunta, la respuesta es esa: es una regla del sistema, no un truco de edición. En una
demostración **en vivo** esa espera no se puede cortar — `PAUTA_DEMO.md` §3 explica las dos
salidas.

## Limitaciones

- **Sin voz y sin cursor visible.** La narración la pone el expositor.
- Las aplicaciones móviles se ven **encuadradas a 480 px**: es `MobileWebFrame` (`packages/ui`),
  el encuadre que el propio diseño aplica en pantallas anchas. No es un recorte de la grabación.
- Los datos son sintéticos (`QA`, `@qa-geras.cl`, direcciones de prueba de Clerk) y el pago es el
  simulador: las pantallas lo dicen con el aviso **MODO SIMULACIÓN**.
- Tomás Rivas Soto se aprueba en cámara, pero quedó **de vuelta en *Pendiente*** después de grabar,
  para que la demostración en vivo del 22 pueda repetir ese paso.

## Cómo se regenera

Se grabó con Playwright (video nativo) y se montó con ffmpeg, ambos instalados fuera del monorepo
para no tocar sus dependencias. Los guiones de grabación no se guardaron acá porque dependen de
ids de datos QA que cambian; rehacerlo exige volver a escribirlos.
