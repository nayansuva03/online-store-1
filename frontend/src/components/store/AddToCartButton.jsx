import { ShoppingCart } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { addToCart } from "@/redux/slices/cartSlice";
import { maxQty } from "@/data/products";

export default function AddToCartButton({
  product,
  quantity = 1,
  label = "Add to cart",
  variant = "default",
  className = "",
  onAdded,
}) {
  const dispatch = useDispatch();
  const inCart = useSelector(
    (s) => s.cart.items.find((i) => i.id === product.id)?.quantity ?? 0
  );
  const max = maxQty(product);

  if (product.stock < 1) {
    return (
      <Button disabled variant="outline" className={className}>
        Out of stock
      </Button>
    );
  }

  const handleClick = () => {
    if (inCart >= max) {
      toast.info(`You already have the maximum (${max}) in your cart`);
      return;
    }
    dispatch(addToCart({ id: product.id, quantity, max }));
    toast.success(`${product.name} added to cart`);
    onAdded?.();
  };

  return (
    <Button variant={variant} onClick={handleClick} className={`cursor-pointer ${className}`}>
      <ShoppingCart /> {label}
    </Button>
  );
}
