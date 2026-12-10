import { Link } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Trash2, Truck } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import Layout from "@/components/reusable/Layout";
import ProductImage from "@/components/store/ProductImage";
import EmptyState from "@/components/store/EmptyState";
import { Button } from "@/components/ui/button";
import { getProductById, maxQty } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "@/config/store";
import { clearCart, removeFromCart, setQuantity } from "@/redux/slices/cartSlice";

export default function CartPage() {
  const dispatch = useDispatch();
  const cartItems = useSelector((s) => s.cart.items);

  // join cart entries with catalog data; drop anything no longer in the catalog
  const lines = cartItems
    .map((i) => ({ ...i, product: getProductById(i.id) }))
    .filter((l) => l.product);

  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const savings = lines.reduce((sum, l) => sum + (l.product.mrp - l.product.price) * l.quantity, 0);
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFree = FREE_SHIPPING_ABOVE - subtotal;

  if (lines.length === 0) {
    return (
      <Layout>
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          text="Looks like you haven't added anything yet."
          actionLabel="Start shopping"
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold">
            Your cart <span className="text-lg font-normal text-muted-foreground">({lines.length})</span>
          </h1>
          <button
            type="button"
            onClick={() => {
              dispatch(clearCart());
              toast("Cart cleared");
            }}
            className="text-sm text-muted-foreground hover:text-destructive cursor-pointer"
          >
            Clear cart
          </button>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          {/* Items */}
          <ul className="divide-y divide-border rounded-xl border border-border">
            {lines.map(({ product, quantity }) => {
              const max = maxQty(product);
              return (
                <li key={product.id} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
                  <Link to={`/products/${product.slug}`} className="shrink-0 overflow-hidden rounded-lg">
                    <ProductImage src={product.images[0]} alt={product.name} className="size-24 sm:size-28" />
                  </Link>

                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div>
                        <Link to={`/products/${product.slug}`} className="font-medium hover:underline">
                          {product.name}
                        </Link>
                        <p className="text-xs text-muted-foreground">{product.category}</p>
                      </div>
                      <p className="font-semibold">{formatPrice(product.price * quantity)}</p>
                    </div>

                    <p className="mt-1 text-sm text-muted-foreground">{formatPrice(product.price)} each</p>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center rounded-lg border border-border">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          disabled={quantity <= 1}
                          onClick={() => dispatch(setQuantity({ id: product.id, quantity: quantity - 1, max }))}
                          className="grid size-9 place-items-center hover:bg-muted disabled:opacity-40 cursor-pointer"
                        >
                          <Minus size={14} />
                        </button>
                        <span className="w-9 text-center text-sm font-medium">{quantity}</span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={quantity >= max}
                          onClick={() => dispatch(setQuantity({ id: product.id, quantity: quantity + 1, max }))}
                          className="grid size-9 place-items-center hover:bg-muted disabled:opacity-40 cursor-pointer"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          dispatch(removeFromCart(product.id));
                          toast(`${product.name} removed`);
                        }}
                        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Summary */}
          <aside className="h-fit rounded-xl border border-border p-6 lg:sticky lg:top-24">
            <h2 className="text-lg font-semibold">Order summary</h2>

            <dl className="mt-5 space-y-3 text-sm">
              <Row label="Subtotal" value={formatPrice(subtotal)} />
              {savings > 0 && <Row label="You save" value={`− ${formatPrice(savings)}`} valueClass="text-green-600" />}
              <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} />
              <div className="border-t border-border pt-3">
                <Row label="Total" value={formatPrice(total)} bold />
              </div>
            </dl>

            {remainingForFree > 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
                <Truck size={14} className="mt-0.5 shrink-0" />
                Add {formatPrice(remainingForFree)} more to get free shipping.
              </p>
            )}

            <Button
              onClick={() => toast.info("Checkout will be available once the backend is connected")}
              className="mt-5 h-11 w-full cursor-pointer"
            >
              Proceed to checkout
            </Button>
            <Link to="/products" className="mt-3 block text-center text-sm text-muted-foreground hover:text-foreground">
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </Layout>
  );
}

function Row({ label, value, bold, valueClass = "" }) {
  return (
    <div className={`flex justify-between ${bold ? "text-base font-semibold" : ""}`}>
      <dt className={bold ? "" : "text-muted-foreground"}>{label}</dt>
      <dd className={valueClass}>{value}</dd>
    </div>
  );
}
