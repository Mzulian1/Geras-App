// Pruebas del ciclo de vida de una reserva (@geras/shared), desde el
// server porque acá ya hay vitest configurado y packages/shared no
// tiene runner propio — mismo criterio que dates.test.ts y
// authErrors.test.ts.
//
// Lo que se protege acá es un fallo que dejó el producto a medias sin
// que ningún test se enterara: la familia pagaba, la reserva quedaba en
// `paid_awaiting_confirmation`, y en la app del profesional no aparecía
// entre las pendientes ni traía botones — así que no había forma de
// aceptarla. El flujo completo "reservar → pagar → aceptar" quedaba
// cortado justo en el traspaso entre las dos apps.
//
// Las pruebas por API no lo detectaron porque llamaban al endpoint de
// aceptar directamente, salteándose la pantalla.
import { describe, expect, it } from "vitest";
import type { BookingStatus } from "@geras/shared";
import {
  BOOKING_STATUS_LABELS,
  canFamilyConfirmCompletion,
  canProfessionalRespond,
  canReviewBooking,
  describeFamilyPayment,
  getNextProfessionalAction,
  isSimulatedPayment,
} from "@geras/shared";

const TODOS_LOS_ESTADOS = Object.keys(BOOKING_STATUS_LABELS) as BookingStatus[];

describe("canProfessionalRespond", () => {
  it("le toca al profesional cuando la reserva nace de una solicitud", () => {
    expect(canProfessionalRespond("pending")).toBe(true);
  });

  it("TAMBIÉN le toca cuando la familia ya pagó una reserva directa", () => {
    // El caso que originó todo esto.
    expect(canProfessionalRespond("paid_awaiting_confirmation")).toBe(true);
  });

  it("NO le toca mientras la familia todavía no paga", () => {
    // Acá sí manda el sistema de pago: no hay nada que aceptar.
    expect(canProfessionalRespond("awaiting_payment")).toBe(false);
  });

  it.each<BookingStatus>([
    "confirmed",
    "en_route",
    "in_progress",
    "professional_completed",
    "completed",
    "cancelled",
    "disputed",
  ])("no ofrece aceptar/rechazar desde %s", (estado) => {
    expect(canProfessionalRespond(estado)).toBe(false);
  });
});

describe("responder y avanzar son momentos distintos", () => {
  it("ningún estado permite responder y avanzar a la vez", () => {
    // Si ocurriera, la tarjeta mostraría Aceptar/Rechazar y además el
    // botón del siguiente paso: dos acciones primarias compitiendo.
    for (const estado of TODOS_LOS_ESTADOS) {
      const responde = canProfessionalRespond(estado);
      const avanza = getNextProfessionalAction(estado) !== null;
      expect(responde && avanza, `${estado} ofrece las dos cosas`).toBe(false);
    }
  });

  it("después de aceptar, el profesional siempre tiene un paso siguiente", () => {
    expect(getNextProfessionalAction("confirmed")).not.toBeNull();
    expect(getNextProfessionalAction("en_route")).not.toBeNull();
    expect(getNextProfessionalAction("in_progress")).not.toBeNull();
  });

  it("cuando le toca a la familia, el profesional no tiene nada que hacer", () => {
    expect(getNextProfessionalAction("professional_completed")).toBeNull();
    expect(canFamilyConfirmCompletion("professional_completed")).toBe(true);
  });
});

describe("todos los estados están contemplados", () => {
  it("cada estado del enum tiene etiqueta para el usuario", () => {
    for (const estado of TODOS_LOS_ESTADOS) {
      expect(BOOKING_STATUS_LABELS[estado], `falta etiqueta para ${estado}`).toBeTruthy();
    }
  });

  it("ninguna función del ciclo revienta con un estado cualquiera", () => {
    for (const estado of TODOS_LOS_ESTADOS) {
      expect(() => {
        canProfessionalRespond(estado);
        getNextProfessionalAction(estado);
        canFamilyConfirmCompletion(estado);
        canReviewBooking(estado);
      }).not.toThrow();
    }
  });

  it("solo se puede reseñar una reserva completada", () => {
    for (const estado of TODOS_LOS_ESTADOS) {
      expect(canReviewBooking(estado)).toBe(estado === "completed");
    }
  });
});

describe("describeFamilyPayment", () => {
  const mock = (status: string) => ({ status, provider: "mock" }) as never;

  it("una reserva por solicitud no miente con un 'proximamente'", () => {
    // Antes decia "el pago en linea estara disponible proximamente", y eso
    // dejo de ser cierto: Geras SI cobra en linea por la reserva directa.
    // Lo que pasa es que esta via no lo incluye, que es distinto.
    const texto = describeFamilyPayment("pending", null);
    expect(texto).toContain("directamente con el profesional");
    expect(texto.toLowerCase()).not.toContain("próximamente");
    expect(texto.toLowerCase()).not.toContain("proximamente");
  });

  it("con el pago hecho NO repite que hay que coordinarlo con el profesional", () => {
    // La contradiccion exacta que se reporto: encabezado "Pago recibido" y
    // justo debajo "coordina el pago con el profesional".
    const texto = describeFamilyPayment("paid_awaiting_confirmation", mock("held"));
    expect(texto).not.toContain("directamente con el profesional");
    expect(texto).toContain("Se libera al profesional");
  });

  it("cuenta el pago liberado y el devuelto tal como quedaron", () => {
    expect(describeFamilyPayment("completed", mock("released"))).toContain("liberó");
    expect(describeFamilyPayment("cancelled", mock("refunded"))).toContain("devuelto");
  });

  it("un pago fallido dice qué hacer, no qué falló", () => {
    const texto = describeFamilyPayment("awaiting_payment", mock("failed"));
    expect(texto).toContain("Actividad");
  });

  it("ninguna frase afirma una retención bancaria real", () => {
    // El proveedor activo es un simulador. La regla escrita en
    // server/src/services/paymentProvider.ts prohibe decir lo contrario.
    const estados = ["pending", "paid", "held", "released", "refunded", "failed"];
    for (const estado of estados) {
      const texto = describeFamilyPayment("confirmed", mock(estado)).toLowerCase();
      expect(texto, estado).not.toContain("retenido");
      expect(texto, estado).not.toContain("protegido");
      expect(texto, estado).not.toContain("banco");
    }
  });

  it("reconoce al simulador para que la pantalla muestre el aviso", () => {
    expect(isSimulatedPayment("mock")).toBe(true);
    expect(isSimulatedPayment(null)).toBe(false);
    expect(isSimulatedPayment("webpay")).toBe(false);
  });

  it("siempre devuelve una frase, nunca vacío", () => {
    for (const estado of ["pending", "paid", "held", "released", "refunded", "failed"]) {
      expect(describeFamilyPayment("confirmed", mock(estado)).length).toBeGreaterThan(10);
    }
    for (const b of TODOS_LOS_ESTADOS) {
      expect(describeFamilyPayment(b, null).length).toBeGreaterThan(10);
    }
  });
});
