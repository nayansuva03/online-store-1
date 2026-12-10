import Navbar from "./Navbar";
import Footer from "./Footer";

// Shared page frame: navbar on top, footer at the bottom.
export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-6 md:px-12">{children}</main>
      <Footer />
    </div>
  );
}
