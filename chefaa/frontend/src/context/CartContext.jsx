import { createContext, useContext, useEffect, useReducer } from 'react'
import { cartCount, cartReducer, cartTotal } from '../reducers/cartReducer.js'

const CartContext = createContext(null)
const KEY = 'chefaa-cart'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, undefined, load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items))
  }, [items])

  const value = { items, dispatch, total: cartTotal(items), count: cartCount(items) }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
