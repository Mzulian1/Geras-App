// ============================================================
// CICLO DE EJECUCIÓN DE UNA RESERVA (post-aceptación)
//
// Única fuente de verdad de "qué acción sigue" y "qué se puede hacer
// desde este estado" — la usan mobile-profesional (en camino/iniciar/
// finalizar) y mobile-familia (confirmar/reseñar) para decidir qué
// botones mostrar. La máquina de estados real vive en las RPCs de
// Postgres (migración 022): esto es solo la proyección de lectura de
// esas mismas reglas para la UI, no una segunda copia de la validación
// — el server siempre vuelve a validar la transición en la base.
// ============================================================
import type { BookingStatus, PaymentStatus } from "../types";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  awaiting_payment: "Esperando el pago",
  paid_awaiting_confirmation: "Pago recibido, esperando al profesional",
  pending: "Esperando que el profesional confirme",
  confirmed: "Confirmada",
  en_route: "El profesional va en camino",
  in_progress: "Servicio en curso",
  professional_completed: "Esperando tu confirmación",
  completed: "Completada",
  cancelled: "Cancelada",
  disputed: "En revisión por un reclamo",
};

// Estados en los que la reserva ya existe en la base pero todavía no
// llegó a manos del profesional. Se agrupan acá porque la UI los trata
// igual: la reserva es real y hay que mostrarla, pero la acción que
// sigue es del sistema de pago, no de una persona.
const PAYMENT_STAGE: BookingStatus[] = ["awaiting_payment", "paid_awaiting_confirmation"];

export function isPaymentStage(status: BookingStatus): boolean {
  return PAYMENT_STAGE.includes(status);
}

/** Una reserva "viva": ni cancelada, ni completada, ni en disputa. */
export function isActiveBooking(status: BookingStatus): boolean {
  return !["completed", "cancelled", "disputed"].includes(status);
}

/**
 * ¿Le toca al profesional aceptar o rechazar esta reserva?
 *
 * Son DOS estados, no uno, y conviene tener claro por qué:
 *
 *   `pending`                    reserva nacida de una solicitud/match.
 *   `paid_awaiting_confirmation` reserva directa que la familia ya pagó.
 *
 * Los dos significan lo mismo para el profesional —"hay una reserva
 * esperando tu respuesta"— aunque vengan por caminos distintos.
 *
 * Esto existe porque `paid_awaiting_confirmation` quedaba agrupado con
 * `awaiting_payment` bajo "etapa de pago", y de ahí salía la idea de que
 * "la acción que sigue es del sistema de pago, no de una persona". Para
 * `awaiting_payment` es cierto; para `paid_awaiting_confirmation` no: el
 * pago ya ocurrió y quien tiene que actuar es el profesional. Con esa
 * confusión, la pantalla de Reservas mandaba la reserva pagada a
 * "Finalizadas" y sin botones, así que la familia pagaba y el
 * profesional no tenía forma de aceptarla.
 */
export function canProfessionalRespond(status: BookingStatus): boolean {
  return status === "pending" || status === "paid_awaiting_confirmation";
}

export type ProfessionalBookingAction = "en-route" | "start" | "complete-service";

const PROFESSIONAL_ACTION_BY_STATUS: Partial<Record<BookingStatus, { action: ProfessionalBookingAction; label: string }>> = {
  confirmed: { action: "en-route", label: "Voy en camino" },
  en_route: { action: "start", label: "Iniciar servicio" },
  in_progress: { action: "complete-service", label: "Finalizar servicio" },
};

// La única acción que puede tomar el profesional desde el estado
// actual de la reserva, o null si no hay ninguna (terminal, o le toca
// actuar a la familia).
export function getNextProfessionalAction(
  status: BookingStatus
): { action: ProfessionalBookingAction; label: string } | null {
  return PROFESSIONAL_ACTION_BY_STATUS[status] ?? null;
}

// La familia solo tiene una acción de progreso posible: confirmar que
// el servicio efectivamente se completó (cancelar es una acción
// aparte, disponible desde otros estados, no "la próxima" del flujo).
export function canFamilyConfirmCompletion(status: BookingStatus): boolean {
  return status === "professional_completed";
}

// Se agregan los dos estados de pago: mientras el profesional no haya
// confirmado, la familia sigue pudiendo desistir (la RPC cancel_booking
// devuelve el pago retenido, si lo hubiera). Es la MISMA lista de
// estados de origen que acepta esa RPC — si cambia una, cambia la otra.
export function canFamilyCancel(status: BookingStatus): boolean {
  return (
    status === "awaiting_payment" ||
    status === "paid_awaiting_confirmation" ||
    status === "pending" ||
    status === "confirmed" ||
    status === "en_route"
  );
}

export function canReviewBooking(status: BookingStatus): boolean {
  return status === "completed";
}

// ============================================================
// QUÉ DECIRLE A LA FAMILIA SOBRE EL PAGO
//
// La pantalla de confirmación mostraba un texto fijo —"el pago en línea
// estará disponible próximamente, coordina el pago directamente con el
// profesional"— debajo de un encabezado que ya decía "Pago recibido".
// Las dos cosas no podían ser ciertas a la vez, y la familia acababa de
// pagar, así que la falsa era la de abajo: sobrevivió a que el pago se
// construyera.
//
// Ahora el texto sale del pago real. Dos caminos conviven y los dos son
// legítimos:
//
//   reserva directa     la familia paga en la app; hay fila en `payments`.
//   reserva por solicitud  nace de un match, sin pago en línea; no la hay.
//
// La ausencia de pago no es un error ni algo "pendiente": es el camino
// por solicitud funcionando como corresponde.
// ============================================================

export type FamilyPaymentView = { status: PaymentStatus; provider: string } | null;

/** El proveedor activo es un simulador y ninguna pantalla puede decir lo contrario. */
export function isSimulatedPayment(provider: string | null | undefined): boolean {
  return provider === "mock";
}

/**
 * Una sola frase, en lenguaje corriente, sobre dónde está el dinero.
 *
 * Nunca afirma que haya una retención bancaria real: mientras el
 * proveedor sea el mock, quien llame a esto debe mostrar además el aviso
 * de simulación (isSimulatedPayment). La regla está escrita en
 * server/src/services/paymentProvider.ts y vale para las tres apps.
 */
export function describeFamilyPayment(bookingStatus: BookingStatus, payment: FamilyPaymentView): string {
  if (!payment) {
    if (bookingStatus === "awaiting_payment") return "Estamos registrando tu pago.";
    return "Esta reserva no se pagó en línea. El pago se coordina directamente con el profesional.";
  }

  switch (payment.status) {
    case "pending":
      return "Estamos confirmando tu pago.";
    case "held":
    case "paid":
      return "Tu pago quedó registrado. Se libera al profesional cuando confirmes que la atención se realizó.";
    case "released":
      return "El pago se liberó al profesional.";
    case "refunded":
      return "El pago fue devuelto.";
    case "failed":
      return "El pago no se pudo completar. Puedes intentarlo otra vez desde Actividad.";
  }
}
