import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import Layout from "@/components/reusable/Layout";
import ProductCard from "@/components/store/ProductCard";
import EmptyState from "@/components/store/EmptyState";
import { getProductById } from "@/data/products";
import { clearLikes } from "@/redux/slices/likesSlice";

export default function LikesPage() {
  const dispatch = useDispatch();
  const ids = useSelector((s) => s.likes.ids);
  const liked = ids.map(getProductById).filter(Boolean);

  if (liked.length === 0) {
    return (
      <Layout>
        <EmptyState
          icon={Heart}
          title="Nothing liked yet"
          text="Tap the heart on any product to save it here for later."
        />
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="py-10">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Your likes</h1>
            <p className="mt-2 text-muted-foreground">
              {liked.length} saved {liked.length === 1 ? "item" : "items"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => dispatch(clearLikes())}
            className="text-sm text-muted-foreground hover:text-destructive cursor-pointer"
          >
            Clear all
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {liked.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </Layout>
  );
}
