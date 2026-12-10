import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Heart, ShoppingCart, ChevronDown, Menu, X, LogOut, User, Package } from "lucide-react";
import { toast } from "sonner";

import { STORE_NAME } from "@/config/store";
import { clearUser } from "@/redux/slices/userSlice";
import { logout } from "@/pages/AuthPage/api/authApi";

// Where each link goes. `id` links scroll to a section of the Welcome page.
const NAV_LINKS = [
    { label: "Home", to: "/home" },
    { label: "Categories", to: "/categories" },
    { label: "Products", to: "/products" },
    { label: "Contact", id: "footer" }, // scrolls to the footer of the current page
];

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;


// Your DB stores only the Cloudinary public id, so we build the image URL here.
// Returns "" when there is no picture (-> initials avatar is shown instead).
function getAvatarUrl(publicId) {
    if (!publicId || !CLOUD_NAME) return "";
    return `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/w_96,h_96,c_fill,g_face,f_auto,q_auto/${publicId}`;
}

function Avatar({ user }) {
    const [broken, setBroken] = useState(false);
    const url = getAvatarUrl(user.profilePicPublicId) || user.profilePicUrl;

    if (url && !broken) {
        return (
            <img
                src={url}
                alt={user.firstName}
                referrerPolicy="no-referrer"
                onError={() => setBroken(true)}
                className="size-10 rounded-full object-cover"
            />
        );
    }

    // No picture (or it failed to load): first letter of the name
    return (
        <span className="size-10 rounded-full bg-primary text-primary-foreground grid place-items-center text-sm font-semibold uppercase">
            {user.firstName?.[0] ?? "U"}
        </span>
    );
}

// Icon link with a small count badge (cart / likes)
function IconLink({ to, label, count, children }) {
    return (
        <Link to={to} aria-label={label} className="relative hover:opacity-70 transition-opacity">
            {children}
            {count > 0 && (
                <span className="absolute -right-2 -top-2 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-5 text-primary-foreground">
                    {count}
                </span>
            )}
        </Link>
    );
}

function Logo() {
    return (
        <Link to="/" className="text-xl sm:text-2xl font-bold tracking-tight">
            {STORE_NAME}<span className="text-muted-foreground">.</span>
        </Link>
    );
}

export default function Navbar() {
    const { user, loading } = useSelector((state) => state.user);
    const cartCount = useSelector((state) => state.cart.items.reduce((n, i) => n + i.quantity, 0));
    const likesCount = useSelector((state) => state.likes.ids.length);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false); // mobile menu
    const [dropdownOpen, setDropdownOpen] = useState(false); // profile dropdown
    const dropdownRef = useRef(null);

    // Close the profile dropdown on outside click or Escape
    useEffect(() => {
        if (!dropdownOpen) return;
        const onClick = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(false);
        };
        const onKey = (e) => e.key === "Escape" && setDropdownOpen(false);
        document.addEventListener("mousedown", onClick);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onClick);
            document.removeEventListener("keydown", onKey);
        };
    }, [dropdownOpen]);

    // Scroll to the section named in the URL hash (e.g. "/#products")
    useEffect(() => {
        if (!location.hash) return;
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
    }, [location.pathname, location.hash]);

    const handleLogout = async () => {
        setDropdownOpen(false);
        setMenuOpen(false);
        try {
            await logout();
        } catch {
            // even if the request fails, log the user out on this device
        }
        dispatch(clearUser());
        toast.success("Logged out");
        navigate("/");
    };

    const linkTo = (link) => (link.id ? `${location.pathname}#${link.id}` : link.to);

    const linkClass =
        "text-[15px] text-muted-foreground hover:text-foreground transition-colors";

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur">
            <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-6 md:px-12">
                {/* Left: logo */}
                <div className="flex-1">
                    <Logo />
                </div>

                {/* Center: links (desktop) */}
                <ul className="hidden md:flex items-center gap-10">
                    {NAV_LINKS.map((link) => (
                        <li key={link.label}>
                            <Link to={linkTo(link)} className={linkClass}>
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>

                {/* Right: auth area */}
                <div className="flex flex-1 items-center justify-end gap-3 sm:gap-5">
                    <IconLink to="/wishlist" label="Likes" count={likesCount}>
                        <Heart size={24} />
                    </IconLink>
                    <IconLink to="/cart" label="Cart" count={cartCount}>
                        <ShoppingCart size={24} />
                    </IconLink>

                    {loading ? (
                        // still checking the session: reserve space, no flicker
                        <div className="h-10 w-40 rounded-full bg-muted animate-pulse" />
                    ) : user ? (
                        <>
                            {/* Hi, Name + avatar + dropdown */}
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    type="button"
                                    onClick={() => setDropdownOpen((o) => !o)}
                                    aria-haspopup="menu"
                                    aria-expanded={dropdownOpen}
                                    className="flex items-center gap-3 rounded-full py-1 pl-2 hover:opacity-80 transition-opacity cursor-pointer"
                                >
                                    <span className="hidden sm:block max-w-[160px] truncate text-lg font-bold">
                                        Hi, {user.firstName}
                                    </span>
                                    <Avatar user={user} />
                                    <ChevronDown
                                        size={16}
                                        className={`text-muted-foreground transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                                    />
                                </button>

                                {dropdownOpen && (
                                    <div
                                        role="menu"
                                        className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-border bg-popover text-popover-foreground shadow-lg"
                                    >
                                        <div className="border-b border-border px-4 py-3">
                                            <p className="truncate text-sm font-semibold">
                                                {user.firstName} {user.lastName}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                                        </div>
                                        <Link
                                            to="/profile"
                                            role="menuitem"
                                            onClick={() => setDropdownOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
                                        >
                                            <User size={16} /> My Profile
                                        </Link>
                                        <Link
                                            to="/orders"
                                            role="menuitem"
                                            onClick={() => setDropdownOpen(false)}
                                            className="flex items-center gap-2 px-4 py-2.5 text-sm hover:bg-muted"
                                        >
                                            <Package size={16} /> My Orders
                                        </Link>
                                        <button
                                            type="button"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-2 border-t border-border px-4 py-2.5 text-sm text-destructive hover:bg-muted cursor-pointer"
                                        >
                                            <LogOut size={16} /> Log out
                                        </button>
                                    </div>
                                )}
                            </div>
                        </>
                    ) : (
                        <>
                            <Link to="/authentication" className="text-[15px] font-medium hover:opacity-70 transition-opacity">
                                Log in
                            </Link>
                            <Link
                                to="/authentication?mode=signup"
                                className="rounded-xl bg-primary px-5 py-2.5 text-[15px] font-medium text-primary-foreground hover:bg-primary/85 transition-colors"
                            >
                                Sign up
                            </Link>
                        </>
                    )}

                    {/* Hamburger (mobile) */}
                    <button
                        type="button"
                        onClick={() => setMenuOpen((o) => !o)}
                        aria-label={menuOpen ? "Close menu" : "Open menu"}
                        className="md:hidden rounded-lg p-1.5 hover:bg-muted cursor-pointer"
                    >
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {/* Mobile menu */}
            {menuOpen && (
                <ul className="md:hidden border-t border-border bg-background px-6 py-3">
                    {NAV_LINKS.map((link) => (
                        <li key={link.label}>
                            <Link
                                to={linkTo(link)}
                                onClick={() => setMenuOpen(false)}
                                className="block py-3 text-base text-muted-foreground hover:text-foreground"
                            >
                                {link.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </header>
    );
}