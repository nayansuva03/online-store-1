import { Link } from "react-router-dom";
import { formatPrice, discountPercent } from "@/lib/format";
import ProductImage from "./ProductImage";
import Rating from "./Rating";
import LikeButton from "./LikeButton";
import AddToCartButton from "./AddToCartButton";

export default function ProductCard({ product }) {
  const off = discountPercent(product.price, product.mrp);

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <div className="relative">
        <Link to={`/products/${product.slug}`} className="block overflow-hidden">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="h-56 w-full transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {off > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
            {off}% off
          </span>
        )}
        <LikeButton product={product} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{product.category}</p>
        <Link to={`/products/${product.slug}`} className="mt-1 font-medium hover:underline">
          {product.name}
        </Link>
        <Rating value={product.rating} count={product.reviews} className="mt-2" />

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
          {off > 0 && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(product.mrp)}
            </span>
          )}
        </div>

        <div className="mt-auto pt-4">
          <AddToCartButton product={product} className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}
