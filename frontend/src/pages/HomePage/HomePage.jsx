import { Link } from "react-router-dom";
import { ArrowRight, Headphones, Laptop, RotateCcw, ShieldCheck, Smartphone, Tablet, Truck, Headset } from "lucide-react";
import Layout from "@/components/reusable/Layout";
import ProductCard from "@/components/store/ProductCard";
import ProductImage from "@/components/store/ProductImage";
import { categories, products } from "@/data/products";
import { discountPercent, formatPrice } from "@/lib/format";
import { FREE_SHIPPING_ABOVE, STORE_NAME } from "@/config/store";

const CATEGORY_ICONS = {
  Phones: Smartphone,
  Laptops: Laptop,
  Tablets: Tablet,
  Accessories: Headphones,
};

const PERKS = [
  { icon: Truck, title: "Free shipping", text: `On orders above ${formatPrice(FREE_SHIPPING_ABOVE)}` },
  { icon: RotateCcw, title: "7-day returns", text: "Changed your mind? No problem" },
  { icon: ShieldCheck, title: "Secure payments", text: "Your details stay protected" },
  { icon: Headset, title: "Friendly support", text: "We're a message away" },
];

export default function HomePage() {
  const heroProduct = products.find((p) => p.slug === "nova-x-pro");
  const featured = [...products].sort((a, b) => b.rating - a.rating).slice(0, 4);
  const deals = [...products]
    .filter((p) => p.stock > 0)
    .sort((a, b) => discountPercent(b.price, b.mrp) - discountPercent(a.price, a.mrp))
    .slice(0, 4);

  return (
    <Layout>
      {/* Hero */}
      <section className="grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
        <div>
          <p className="text-sm font-medium tracking-wide text-muted-foreground">
            WELCOME TO {STORE_NAME.toUpperCase()}
          </p>
          <h1 className="mt-4 text-4xl font-bold leading-tight md:text-6xl">
            Everything you need, all in one place.
          </h1>
          <p className="mt-6 max-w-md text-muted-foreground">
            Discover quality products, explore new collections and enjoy a simple shopping experience.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/85"
            >
              Shop now <ArrowRight size={16} />
            </Link>
            <Link
              to="/categories"
              className="inline-flex h-11 items-center rounded-lg border border-border px-6 text-sm font-medium hover:bg-muted"
            >
              Browse categories
            </Link>
          </div>
        </div>

        {heroProduct && (
          <Link
            to={`/products/${heroProduct.slug}`}
            className="group relative block overflow-hidden rounded-2xl border border-border"
          >
            <ProductImage
              src={heroProduct.images[0]}
              alt={heroProduct.name}
              className="h-72 w-full transition-transform duration-500 group-hover:scale-105 md:h-96"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-background/90 px-4 py-3 backdrop-blur">
              <div>
                <p className="text-xs text-muted-foreground">Featured</p>
                <p className="font-medium">{heroProduct.name}</p>
              </div>
              <p className="font-semibold">{formatPrice(heroProduct.price)}</p>
            </div>
          </Link>
        )}
      </section>

      {/* Perks */}
      <section className="grid grid-cols-2 gap-4 border-y border-border py-8 lg:grid-cols-4">
        {PERKS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="flex items-start gap-3">
            <Icon size={24} className="mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium">{title}</p>
              <p className="text-xs text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories */}
      <section id="categories" className="py-14">
        <SectionHeading title="Shop by category" linkTo="/categories" linkLabel="All categories" />
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c) => {
            const Icon = CATEGORY_ICONS[c.name] ?? Headphones;
            return (
              <Link
                key={c.name}
                to={`/products?category=${encodeURIComponent(c.name)}`}
                className="flex flex-col items-center rounded-xl border border-border p-8 text-center transition-colors hover:bg-muted"
              >
                <Icon size={32} />
                <h3 className="mt-4 font-medium">{c.name}</h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section id="products" className="pb-14">
        <SectionHeading
          title="Top rated"
          subtitle="Customer favourites, picked by ratings."
          linkTo="/products"
          linkLabel="View all"
        />
        <ProductGrid items={featured} />
      </section>

      {/* Deals */}
      <section className="pb-6">
        <SectionHeading
          title="Best deals"
          subtitle="The biggest discounts right now."
          linkTo="/products?sort=discount"
          linkLabel="More deals"
        />
        <ProductGrid items={deals} />
      </section>
    </Layout>
  );
}

function SectionHeading({ title, subtitle, linkTo, linkLabel }) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {linkTo && (
        <Link to={linkTo} className="flex shrink-0 items-center gap-1 text-sm font-medium hover:underline">
          {linkLabel} <ArrowRight size={14} />
        </Link>
      )}
    </div>
  );
}

function ProductGrid({ items }) {
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
