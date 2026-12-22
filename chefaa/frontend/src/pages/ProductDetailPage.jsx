import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api/index.js";
import ProductCard, { RxBadge, StockBadge } from "../components/ProductCard.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import { Alert, Card } from "../components/ui.jsx";
import { money } from "../utils/format.js";

function ProductDetailPage() {
    const { id } = useParams();
    const [product, setProduct] = useState(null);
    const [alternatives, setAlternatives] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let ignore = false;
        setLoading(true);
        setError("");

        api.getProduct(id)
            .then((data) => {
                if (!ignore) setProduct(data);
            })
            .catch(() => {
                if (!ignore) setError("Could not load this product.");
            })
            .finally(() => {
                if (!ignore) setLoading(false);
            });

        // Alternatives are optional, so ignore errors
        api.getAlternatives(id)
            .then((data) => {
                if (!ignore) setAlternatives(data);
            })
            .catch(() => {
                if (!ignore) setAlternatives([]);
            });

        return () => {
            ignore = true;
        };
    }, [id]);

    if (loading) return <p role="status" className="py-8 text-center text-slate-500">Loading…</p>;

    if (error || !product) {
        return (
            <div className="text-center">
                <Alert>{error || "Product not found."}</Alert>
                <Link to="/" className="text-brand underline">Back to catalog</Link>
            </div>
        );
    }

    return (
        <>
            <Link to="/" className="text-brand">&larr; Back to catalog</Link>
            <Card className="mt-3 grid gap-4 md:grid-cols-2">
                {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} className="max-h-72 w-full object-contain" />
                    : <div className="flex h-64 items-center justify-center rounded-md bg-slate-100 text-slate-500">No image</div>}
                <div className="space-y-3">
                    <h1 className="text-2xl font-bold">{product.name}</h1>
                    <p className="text-slate-500">Active ingredient: <strong>{product.activeIngredient}</strong></p>
                    <p className="text-xl font-bold text-brand">{money(product.price)}</p>
                    <div className="flex flex-wrap gap-2">
                        <StockBadge product={product} />
                        <RxBadge product={product} />
                        {product.stockQuantity > 0 && <span className="text-sm">{product.stockQuantity} available</span>}
                    </div>
                    <AddToCartButton product={product} />
                </div>
            </Card>

            <h2 className="mb-3 mt-8 font-semibold">Alternatives with the same active ingredient</h2>
            {alternatives.length === 0 ? (
                <p className="text-slate-500">No alternatives available.</p>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {alternatives.map((p) => <ProductCard key={p.productId} product={p} />)}
                </div>
            )}
        </>
    );
}

export default ProductDetailPage;
