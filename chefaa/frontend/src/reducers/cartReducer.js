// Cart state: array of { productId, name, price, stock, requiresPrescription, quantity }
const clamp = (q, stock) => Math.max(1, Math.min(q, stock))

const toLine = (p, quantity) => ({
  productId: p.productId,
  name: p.name,
  price: p.price,
  stock: p.stockQuantity,
  requiresPrescription: p.requiresPrescription,
  quantity: clamp(quantity, p.stockQuantity),
})

export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const p = action.product
      if (p.stockQuantity <= 0) return items
      const found = items.find((i) => i.productId === p.productId)
          const rx = p.substituteFor ? { substituteFor: p.substituteFor, prescriptionImageId: p.prescriptionImageId } : {}
          if (!found) return [...items, { ...toLine(p, 1), ...rx }]
          return items.map((i) => (i === found ? { ...i, ...toLine(p, i.quantity + 1), ...rx } : i))
    }
    case 'setQuantity':
      return items.map((i) => (i.productId === action.productId ? { ...i, quantity: clamp(action.quantity, i.stock) } : i))
    case 'remove':
      return items.filter((i) => i.productId !== action.productId)
    case 'sync': {
      // refresh price and stock from the server; drop deleted or sold-out products
      const fresh = new Map(action.products.map((p) => [p.productId, p]))
      return items
        .filter((i) => fresh.get(i.productId)?.stockQuantity > 0)
          .map((i) => ({ ...i, ...toLine(fresh.get(i.productId), i.quantity) }))
    }
    case 'clear':
      return []
    default:
      return items
  }
}

// add in piasters to avoid floating point drift; the server calculates the real total
export const cartTotal = (items) => items.reduce((s, i) => s + Math.round(i.price * 100) * i.quantity, 0) / 100
export const cartCount = (items) => items.reduce((s, i) => s + i.quantity, 0)
