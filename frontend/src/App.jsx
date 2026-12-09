import { Route, Routes } from "react-router-dom"
import WelcomePage from "./pages/WelcomePage/WelcomePage"
import HomePage from "./pages/HomePage/HomePage"
import Error404 from "./pages/Error404/Error404"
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
        <Route path="/authentication" element={<AuthPage />} />
        <Route path="/loading" element={<LoadingPage />} />
        <Route path="/verify-otp" element={<OTPPage />} />
      </Routes>
      <Toaster position="top-center" richColors />
    </>
  )
}

export default App
