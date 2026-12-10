import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SearchX, X } from "lucide-react";
import Layout from "@/components/reusable/Layout";
import ProductCard from "@/components/store/ProductCard";
import EmptyState from "@/components/store/EmptyState";
import { categories, products } from "@/data/products";
import { discountPercent } from "@/lib/format";

const SORTS = {
  featured: { label: "Featured", fn: () => 0 },
  "price-asc": { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", fn: (a, b) => b.price - a.price },
  rating: { label: "Top rated", fn: (a, b) => b.rating - a.rating },
  discount: {
    label: "Biggest discount",
    fn: (a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp),
  },
};

// Filters live in the URL (?category=Phones&q=watch&sort=rating&stock=1)
// so a filtered page can be shared, bookmarked and used with the back button.
export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const sort = SORTS[params.get("sort")] ? params.get("sort") : "featured";
  const inStockOnly = params.get("stock") === "1";

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return products
      .filter((p) => !category || p.category === category)
      .filter((p) => !inStockOnly || p.stock > 0)
      .filter(
        (p) =>
          !term ||
          p.name.toLowerCase().includes(term) ||
          p.brand.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
      )
      .sort(SORTS[sort].fn);
  }, [category, q, sort, inStockOnly]);

  const hasFilters = category || q || inStockOnly || sort !== "featured";

  const chip = (active) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors cursor-pointer ${
      active ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-muted"
    }`;

  return (
    <Layout>
      <div className="py-10">
        <h1 className="text-3xl font-bold">{category || "All products"}</h1>
        <p className="mt-2 text-muted-foreground">
          {results.length} {results.length === 1 ? "product" : "products"}
        </p>

        {/* Controls */}
        <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={q}
              onChange={(e) => setParam("q", e.target.value)}
              placeholder="Search products"
              className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setParam("stock", e.target.checked ? "1" : "")}
                className="size-4 accent-primary"
              />
              In stock only
            </label>
            <select
              value={sort}
              onChange={(e) => setParam("sort", e.target.value === "featured" ? "" : e.target.value)}
              aria-label="Sort products"
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              {Object.entries(SORTS).map(([key, { label }]) => (
                <option key={key} value={key}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Category chips */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button type="button" className={chip(!category)} onClick={() => setParam("category", "")}>
            All
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              type="button"
              className={chip(category === c.name)}
              onClick={() => setParam("category", c.name)}
            >
              {c.name}
            </button>
          ))}
          {hasFilters && (
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="ml-1 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X size={14} /> Clear filters
            </button>
          )}
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No products found"
            text="Try a different search or clear your filters."
            actionLabel="See all products"
            actionTo="/products"
          />
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
