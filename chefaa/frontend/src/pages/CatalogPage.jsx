import { useEffect, useState } from "react";
import { api } from "../api/index.js";
import ProductCard from "../components/ProductCard.jsx";
import Pagination from "../components/Pagination.jsx";
import { Alert, Card } from "../components/ui.jsx";

const PAGE_SIZE = 8;

function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState([]);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load categories once
  useEffect(() => {
    api.getCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  // Wait a bit after typing before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load products when filters or page change
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    api.getProducts({ search, categoryId, page, pageSize: PAGE_SIZE })
      .then((data) => {
        if (ignore) return;
        setProducts(data.items);
        setTotalCount(data.totalCount);
      })
      .catch(() => {
        if (!ignore) setError("Could not load products. Please try again.");
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [search, categoryId, page]);

  const handleCategoryChange = (e) => {
    setCategoryId(e.target.value);
    setPage(1);
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  return (
    <>
      <div className="mb-4 flex flex-wrap gap-3">
        <input type="search" aria-label="Search products" className="field min-w-60 flex-1" placeholder="Search by name or active ingredient..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        <select aria-label="Category" className="field !w-auto" value={categoryId} onChange={handleCategoryChange}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.categoryId} value={c.categoryId}>{c.name}</option>)}
        </select>
      </div>

      <Alert>{error}</Alert>

      {loading ? (
        <p role="status" className="py-8 text-center text-slate-500">Loading…</p>
      ) : products.length === 0 ? (
        !error && <Card className="text-center text-slate-500">No products found.</Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.productId} product={p} />)}
        </div>
      )}

      <Pagination page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}

export default CatalogPage;
