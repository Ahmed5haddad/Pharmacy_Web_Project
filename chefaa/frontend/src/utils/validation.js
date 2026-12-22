// Mirrors the backend rules in CreateOrderRequest and OrderService
export function validateCheckout({ deliveryAddress, prescriptionNote }, needsPrescription) {
  if (deliveryAddress.trim().length < 5) return 'Enter a delivery address (at least 5 characters).'
  if (needsPrescription && !prescriptionNote.trim()) return 'A prescription note is required for this order.'
  return ''
}
