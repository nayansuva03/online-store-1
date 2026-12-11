import { Route, Routes } from "react-router-dom"
import WelcomePage from "./pages/WelcomePage/WelcomePage"
import HomePage from "./pages/HomePage/HomePage"
import CategoriesPage from "./pages/CategoriesPage/CategoriesPage"
import ProductsPage from "./pages/ProductsPage/ProductsPage"
import ProductDetailPage from "./pages/ProductDetailPage/ProductDetailPage"
import CartPage from "./pages/CartPage/CartPage"
import LikesPage from "./pages/LikesPage/LikesPage"
import Error404 from "./pages/Error404/Error404"
import ProfilePage from "./pages/ProfilePage/ProfilePage"
import AuthPage from "./pages/AuthPage/AuthPage"
import LoadingPage from "./components/reusable/LoadingPage"
import OTPPage from "./components/reusable/OTPPage"

import { Toaster } from "@/components/ui/sonner";
import useAuthSession from "@/hooks/useAuthSession";

function App() {
  // restore the logged-in user after a page refresh
  useAuthSession();

  return (
    <>
      <Routes>
        <Route path="*" element={<Error404 />} />
        <Route path="/" element={<WelcomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/categories" element={<CategoriesPage />} />
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/:slug" element={<ProductDetailPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/wishlist" element={<LikesPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/authentication" element={<AuthPage />} />
        <Route path="/loading" element={<LoadingPage />} />
        <Route path="/verify-otp" element={<OTPPage />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </>
  )
}

export default App
