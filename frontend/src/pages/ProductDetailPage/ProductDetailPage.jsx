import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Check, Minus, PackageSearch, Plus, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { useDispatch } from "react-redux";
import Layout from "@/components/reusable/Layout";
import ProductCard from "@/components/store/ProductCard";
import ProductImage from "@/components/store/ProductImage";
import Rating from "@/components/store/Rating";
import LikeButton from "@/components/store/LikeButton";
import AddToCartButton from "@/components/store/AddToCartButton";
import EmptyState from "@/components/store/EmptyState";
import { Button } from "@/components/ui/button";
import { getProductBySlug, maxQty, products } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { addToCart } from "@/redux/slices/cartSlice";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = getProductBySlug(slug);

  if (!product) {
    return (
      <Layout>
        <EmptyState
          icon={PackageSearch}
          title="Product not found"
          text="This product doesn't exist or is no longer available."
        />
      </Layout>
    );
  }

  // key resets the quantity + selected image when moving between products
  return (
    <Layout>
      <ProductDetail key={product.id} product={product} />
    </Layout>
  );
}

function ProductDetail({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);

  const max = maxQty(product);
  const off = discountPercent(product.price, product.mrp);
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const buyNow = () => {
    dispatch(addToCart({ id: product.id, quantity: qty, max }));
    navigate("/cart");
  };

  return (
    <div className="py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-foreground">Home</Link>
        <span>/</span>
        <Link to="/products" className="hover:text-foreground">Products</Link>
        <span>/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-foreground"
        >
          {product.category}
        </Link>
        <span>/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-10 md:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-border">
            <ProductImage
              key={product.images[activeImage]}
              src={product.images[activeImage]}
              alt={product.name}
              className="aspect-square w-full"
            />
            <LikeButton product={product} className="absolute right-4 top-4" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`overflow-hidden rounded-lg border-2 cursor-pointer ${
                    i === activeImage ? "border-primary" : "border-border"
                  }`}
                >
                  <ProductImage src={src} alt="" className="size-20" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm uppercase tracking-wide text-muted-foreground">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-bold">{product.name}</h1>
          <Rating value={product.rating} count={product.reviews} className="mt-3" />

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold">{formatPrice(product.price)}</span>
            {off > 0 && (
              <>
                <span className="text-lg text-muted-foreground line-through">
                  {formatPrice(product.mrp)}
                </span>
                <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                  {off}% off
                </span>
              </>
            )}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Inclusive of all taxes</p>

          <p className="mt-6 text-muted-foreground">{product.description}</p>

          <StockNote stock={product.stock} />

          {product.stock > 0 && (
            <div className="mt-6 flex items-center gap-4">
              <span className="text-sm font-medium">Quantity</span>
              <div className="flex items-center rounded-lg border border-border">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={qty <= 1}
                  onClick={() => setQty((q) => q - 1)}
                  className="grid size-10 place-items-center hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <Minus size={16} />
                </button>
                <span className="w-10 text-center text-sm font-medium">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={qty >= max}
                  onClick={() => setQty((q) => q + 1)}
                  className="grid size-10 place-items-center hover:bg-muted disabled:opacity-40 cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <AddToCartButton product={product} quantity={qty} className="h-11 flex-1" />
            {product.stock > 0 && (
              <Button variant="outline" onClick={buyNow} className="h-11 flex-1 cursor-pointer">
                Buy now
              </Button>
            )}
          </div>

          {/* Highlights */}
          <div className="mt-8 border-t border-border pt-6">
            <h2 className="font-semibold">Highlights</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2">
                  <Check size={16} className="mt-0.5 shrink-0" /> {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 grid gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:grid-cols-3">
            <span className="flex items-center gap-2"><Truck size={16} /> Fast delivery</span>
            <span className="flex items-center gap-2"><RotateCcw size={16} /> 7-day returns</span>
            <span className="flex items-center gap-2"><ShieldCheck size={16} /> Warranty included</span>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-bold">You may also like</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function StockNote({ stock }) {
  if (stock < 1) return <p className="mt-4 text-sm font-medium text-destructive">Out of stock</p>;
  if (stock <= 5)
    return <p className="mt-4 text-sm font-medium text-amber-600">Only {stock} left — order soon</p>;
  return <p className="mt-4 text-sm font-medium text-green-600">In stock</p>;
}
