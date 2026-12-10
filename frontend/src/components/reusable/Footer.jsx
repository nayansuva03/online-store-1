import { Link } from "react-router-dom";
import { STORE_NAME } from "@/config/store";

export default function Footer() {
  return (
    <footer id="footer" className="mt-20 border-t border-border">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-4 md:px-12">
        <div className="md:col-span-2">
          <h2 className="text-lg font-bold">
            {STORE_NAME}<span className="text-muted-foreground">.</span>
          </h2>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Quality products, simple shopping. Questions? Write to us and we'll get back within a day.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link to="/products" className="hover:text-foreground">All products</Link></li>
            <li><Link to="/categories" className="hover:text-foreground">Categories</Link></li>
            <li><Link to="/wishlist" className="hover:text-foreground">Likes</Link></li>
            <li><Link to="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>support@example.com</li>
            <li>Mon–Sat, 10am – 7pm</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border px-6 py-5 text-center text-sm text-muted-foreground md:px-12">
        © {new Date().getFullYear()} {STORE_NAME}. All rights reserved.
      </div>
    </footer>
  );
}
