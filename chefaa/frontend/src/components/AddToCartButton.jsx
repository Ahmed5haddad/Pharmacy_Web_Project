import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useNotify } from '../context/NotificationContext.jsx'
import { Button } from './ui.jsx'

export default function AddToCartButton({ product }) {
  const { user } = useAuth()
  const { items, dispatch } = useCart()
  const notify = useNotify()
  const navigate = useNavigate()
  if (user?.role === 'Admin') return null

  const inCart = items.find((i) => i.productId === product.productId)?.quantity ?? 0

  function add() {
    if (!user) return navigate('/login')
    dispatch({ type: 'add', product })
    notify(`${product.name} added to cart.`)
  }

  return (
    <Button disabled={product.stockQuantity <= 0 || inCart >= product.stockQuantity} onClick={add}>
      Add to cart
    </Button>
  )
}
