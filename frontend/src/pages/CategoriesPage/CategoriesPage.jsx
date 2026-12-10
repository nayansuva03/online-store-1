import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Layout from "@/components/reusable/Layout";
import ProductImage from "@/components/store/ProductImage";
import { categories, products } from "@/data/products";

export default function CategoriesPage() {
  return (
    <Layout>
      <div className="py-10">
        <h1 className="text-3xl font-bold">Categories</h1>
        <p className="mt-2 text-muted-foreground">Pick a category to start browsing.</p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          {categories.map((c) => {
            const inCategory = products.filter((p) => p.category === c.name);
            const cover = inCategory[0]?.images[0];
            return (
              <Link
                key={c.name}
                to={`/products?category=${encodeURIComponent(c.name)}`}
                className="group relative block overflow-hidden rounded-2xl border border-border"
              >
                <ProductImage
                  src={cover}
                  alt={c.name}
                  className="h-56 w-full transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-background/90 px-4 py-3 backdrop-blur">
                  <div>
                    <h2 className="font-semibold">{c.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {c.blurb} · {inCategory.length} {inCategory.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <ArrowRight size={18} />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </Layout>
  );
}
