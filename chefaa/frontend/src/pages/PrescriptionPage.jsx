import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/index.js'
import { useCart } from '../context/CartContext.jsx'
import { money } from '../utils/format.js'
import { Alert, Button, Card, PageTitle, buttonClass } from '../components/ui.jsx'

export default function PrescriptionPage() {
    const { dispatch } = useCart()
    const [products, setProducts] = useState(null)
    const [selected, setSelected] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [added, setAdded] = useState(false)
    const [imageId, setImageId] = useState(null)

    async function upload(e) {
        const file = e.target.files[0]
        if (!file) return
        e.target.value = '' // allow picking the same file again
        setError('')
        setProducts(null)
        setAdded(false)
        setLoading(true)
        try {
            const form = new FormData()
            form.append('file', file)
            const { prescriptionImageId, items: found } = await api.readPrescription(form)
            setImageId(prescriptionImageId)
            setProducts(found)
            setSelected(found.flatMap((x, i) => (x.product?.stockQuantity > 0 && !x.isSubstitute ? [i] : [])))
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const toggle = (id) =>
        setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

    function addToCart() {
        selected.forEach((i) => {
            const { product, requested, isSubstitute } = products[i]
            dispatch({
                type: 'add', product: {
                    ...product,
                    substituteFor: isSubstitute ? requested : null,
                    prescriptionImageId: isSubstitute ? imageId : null,
                }
            })
        })
        setAdded(true)
    }

    return (
        <>
            <PageTitle>Upload prescription</PageTitle>
            <Card>
                <p className="mb-3 text-sm text-slate-500">
                    Your image is sent to an external AI service to read it. The list may be incomplete, so please check it.
                </p>
                <input type="file" accept="image/jpeg,image/png" aria-label="Prescription image"
                    disabled={loading} onChange={upload} />
                {loading && <p role="status" className="mt-3">Reading your prescription…</p>}
            </Card>

            <div className="mt-4">
                <Alert>{error}</Alert>
                {products?.length === 0 && <p>No matching medicines were found.</p>}
                {products?.length > 0 && (
                    <Card>
                        {products.map(({ requested, product, isSubstitute }, i) => (
                            <label key={i} className="flex items-center gap-3 py-2">
                                <input type="checkbox" checked={selected.includes(i)}
                                    disabled={!product || product.stockQuantity <= 0} onChange={() => toggle(i)} />
                                <span className="flex-1">
                                    {product ? product.name : `${requested} (not available)`}
                                    {isSubstitute && <span className="block text-xs text-amber-700">Suggested instead of {requested}. A pharmacist will review it.</span>}
                                </span>
                                {product && <span>{money(product.price)}</span>}
                            </label>
                        ))}
                        <div className="mt-3 flex items-center gap-3">
                            <Button disabled={added || selected.length === 0} onClick={addToCart}>Add to cart</Button>
                            {added && <Link to="/cart" className={buttonClass('ghost')}>Go to cart</Link>}
                        </div>
                    </Card>
                )}
            </div>
        </>
    )
}