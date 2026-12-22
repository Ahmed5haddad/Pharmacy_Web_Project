import { Link } from 'react-router-dom'
import { money } from '../utils/format.js'
import AddToCartButton from './AddToCartButton.jsx'
import { Badge, Card, buttonClass } from './ui.jsx'

export const StockBadge = ({ product }) =>
  product.stockQuantity > 0
    ? <Badge className="bg-emerald-100 text-emerald-800">In stock</Badge>
    : <Badge className="bg-slate-200 text-slate-700">Out of stock</Badge>

export const RxBadge = ({ product }) =>
  product.requiresPrescription ? <Badge className="bg-warning-light text-warning">Prescription required</Badge> : null

function ProductCard({ product }) {
  return (
    <Card className="flex h-full flex-col gap-2">
      {product.imageUrl
        ? <img src={product.imageUrl} alt={product.name} className="h-36 w-full object-contain" />
        : <div className="flex h-36 items-center justify-center rounded-md bg-slate-100 text-sm text-slate-500">No image</div>}
      <h2 className="font-semibold">{product.name}</h2>
      <p className="text-sm text-slate-500">{product.activeIngredient}</p>
      <p className="font-bold text-brand">{money(product.price)}</p>
      <div className="flex flex-wrap gap-1"><StockBadge product={product} /><RxBadge product={product} /></div>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link to={`/products/${product.productId}`} className={buttonClass('ghost')}>View details</Link>
        <AddToCartButton product={product} />
      </div>
    </Card>
  )
}

export default ProductCard
