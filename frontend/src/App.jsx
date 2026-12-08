import { Route, Routes } from "react-router-dom"
import WelcomePage from "./components/pages/WelcomePage"
import HomePage from "./components/pages/HomePage"
import Error404 from "./components/reusable/Error404"
import AuthPage from "./components/pages/AuthPage"
import LoadingPage from "./components/reusable/LoadingPage"
import OTPPage from "./components/reusable/OTPPage"

import { Toaster } from "@/components/ui/sonner";

function App() {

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
