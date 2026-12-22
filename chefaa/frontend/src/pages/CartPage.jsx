import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { money } from '../utils/format.js'
import { Button, Card, PageTitle, buttonClass } from '../components/ui.jsx'

export default function CartPage() {
  const { items, dispatch, total } = useCart()

  if (items.length === 0) return (
    <Card className="text-center">
      <p className="mb-3 text-slate-500">Your cart is empty.</p>
      <Link to="/" className={buttonClass()}>Browse products</Link>
    </Card>
  )

  const setQuantity = (productId, quantity) => dispatch({ type: 'setQuantity', productId, quantity })

  return (
    <>
      <PageTitle>Cart</PageTitle>
      <div className="space-y-3">
        {items.map((i) => (
          <Card key={i.productId}>
            <article aria-label={i.name} className="flex flex-wrap items-center gap-3">
              <h2 className="min-w-40 flex-1 font-semibold">{i.name}</h2>
              <div className="flex items-center gap-2">
                <Button variant="ghost" aria-label="Decrease" disabled={i.quantity <= 1} onClick={() => setQuantity(i.productId, i.quantity - 1)}>−</Button>
                <span aria-label="Quantity">{i.quantity}</span>
                <Button variant="ghost" aria-label="Increase" disabled={i.quantity >= i.stock} onClick={() => setQuantity(i.productId, i.quantity + 1)}>+</Button>
              </div>
              <span className="w-28 text-right font-semibold">{money(i.price * i.quantity)}</span>
              <Button variant="danger" onClick={() => dispatch({ type: 'remove', productId: i.productId })}>Remove</Button>
            </article>
          </Card>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-end gap-4">
        <p className="text-lg font-bold">Total: {money(total)}</p>
        <Link to="/checkout" className={buttonClass()}>Checkout</Link>
      </div>
    </>
  )
}
