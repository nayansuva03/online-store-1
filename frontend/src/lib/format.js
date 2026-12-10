const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export const formatPrice = (n) => inr.format(n);

export const discountPercent = (price, mrp) =>
  mrp > price ? Math.round((1 - price / mrp) * 100) : 0;
