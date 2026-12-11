import { Truck } from "lucide-react";
import { formatPrice, discountPercent } from "@/lib/format";
import { FREE_SHIPPING_ABOVE, SHIPPING_FEE } from "@/config/store";

// lines: [{ product, quantity }]. Children (buttons, links) render at the bottom.
// Reusable later on the checkout page.
export default function OrderSummary({ lines, children }) {
  const itemCount = lines.reduce((n, l) => n + l.quantity, 0);
  const mrpTotal = lines.reduce((sum, l) => sum + l.product.mrp * l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const discount = mrpTotal - subtotal;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFree = FREE_SHIPPING_ABOVE - subtotal;

  return (
    <aside className="h-fit rounded-xl border border-border p-6 lg:sticky lg:top-24">
      <h2 className="text-lg font-semibold">Order summary</h2>

      {/* every item: name, quantity and price */}
      <ul className="mt-5 max-h-64 divide-y divide-border overflow-y-auto pr-1 text-sm">
        {lines.map(({ product, quantity }) => (
          <li key={product.id} className="flex justify-between gap-3 py-2.5 first:pt-0">
            <div className="min-w-0">
              <p className="truncate font-medium">{product.name}</p>
              <p className="text-xs text-muted-foreground">
                {quantity} × {formatPrice(product.price)}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-medium">{formatPrice(product.price * quantity)}</p>
              {product.mrp > product.price && (
                <p className="text-xs text-muted-foreground line-through">{formatPrice(product.mrp * quantity)}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      <dl className="mt-4 space-y-3 border-t border-border pt-4 text-sm">
        <Row label={`Price (${itemCount} ${itemCount === 1 ? "item" : "items"})`} value={formatPrice(mrpTotal)} />
        {discount > 0 && (
          <Row
            label={`Discount (${discountPercent(subtotal, mrpTotal)}% off)`}
            value={`− ${formatPrice(discount)}`}
            valueClass="text-green-600"
          />
        )}
        <Row label="Shipping" value={shipping === 0 ? "Free" : formatPrice(shipping)} valueClass={shipping === 0 ? "text-green-600" : ""} />
        <div className="border-t border-border pt-3">
          <Row label="Total" value={formatPrice(total)} bold />
        </div>
      </dl>

      {discount > 0 && (
        <p className="mt-4 rounded-lg bg-green-600/10 p-3 text-center text-sm font-medium text-green-700 dark:text-green-500">
          You save {formatPrice(discount)} on this order
        </p>
      )}

      {remainingForFree > 0 && (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          <Truck size={14} className="mt-0.5 shrink-0" />
          Add {formatPrice(remainingForFree)} more to get free shipping.
        </p>
      )}

      {children}
    </aside>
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
