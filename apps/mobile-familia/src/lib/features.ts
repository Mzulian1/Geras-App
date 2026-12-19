// Feature flags de la app.
//
// OJO con el nombre: `paymentsEnabled` NO significa "Geras cobra en
// linea". Geras ya cobra — la reserva directa pasa por /booking/payment
// contra POST /bookings/:id/pay. Este flag es mas estrecho: dice si el
// camino POR SOLICITUD (requests/new, paso "review") pide un medio de
// pago. Hoy no lo pide, y por eso ese resumen avisa que el pago de esa
// via se coordina con el profesional.
//
// El comentario anterior decia "no hay backend de pagos todavia", que
// era cierto cuando se escribio y dejo de serlo despues. De ahi salio el
// texto que prometia el pago "proximamente" en una pantalla donde la
// familia acababa de pagar.
export const paymentsEnabled = false;
