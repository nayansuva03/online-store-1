import { Heart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { toggleLike } from "@/redux/slices/likesSlice";

export default function LikeButton({ product, className = "" }) {
  const dispatch = useDispatch();
  const liked = useSelector((s) => s.likes.ids.includes(product.id));

  const handleClick = () => {
    dispatch(toggleLike(product.id));
    toast(liked ? "Removed from likes" : "Added to likes");
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={liked ? "Remove from likes" : "Add to likes"}
      aria-pressed={liked}
      className={`grid size-9 place-items-center rounded-full border border-border bg-background/90 backdrop-blur transition-colors hover:bg-muted cursor-pointer ${className}`}
    >
      <Heart size={18} className={liked ? "fill-red-500 text-red-500" : ""} />
    </button>
  );
}
