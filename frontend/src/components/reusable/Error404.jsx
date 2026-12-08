import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Home, Search } from 'lucide-react';

const Error404 = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-white text-neutral-950 flex flex-col font-sans antialiased selection:bg-neutral-900 selection:text-white">
            {/* Top Navigation Bar matching Home design */}
            <header className="w-full border-b border-neutral-100 bg-white">
                <div className="max-w-7xl mx-auto px-6 sm:px-10 h-20 flex items-center justify-between">
                    <Link
                        to="/"
                        className="text-xl font-bold tracking-tight text-neutral-950 flex items-center"
                    >
                        Online Store<span className="text-neutral-400">.</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-neutral-500">
                        <Link to="/" className="hover:text-neutral-950 transition-colors">
                            Home
                        </Link>
                        <Link to="/categories" className="hover:text-neutral-950 transition-colors">
                            Categories
                        </Link>
                        <Link to="/products" className="hover:text-neutral-950 transition-colors">
                            Products
                        </Link>
                        <Link to="/contact" className="hover:text-neutral-950 transition-colors">
                            Contact
                        </Link>
                    </nav>

                    <div className="flex items-center gap-5">
                        <Link
                            to="/authentication"
                            className="text-sm font-medium text-neutral-700 hover:text-neutral-950 transition-colors"
                        >
                            Log in
                        </Link>
                        <Link
                            to="/authentication"
                            className="text-sm font-medium bg-neutral-950 text-white px-5 py-2.5 rounded-lg hover:bg-neutral-800 transition-colors"
                        >
                            Sign up
                        </Link>
                    </div>
                </div>
            </header>

            {/* Main 404 Content Area */}
            <main className="flex-1 flex flex-col items-center justify-center px-6 py-16 text-center">
                <div className="max-w-xl w-full flex flex-col items-center">
                    {/* Eyebrow Label matching "WELCOME TO ONLINE STORE" */}
                    <span className="text-xs font-medium tracking-[0.2em] uppercase text-neutral-400 mb-4">
                        Error 404 &bull; Page Not Found
                    </span>

                    {/* Bold Hero Heading matching Home typography */}
                    <h1 className="text-4xl sm:text-5xl md:text-[3.5rem] font-extrabold tracking-tight text-neutral-950 leading-[1.1] mb-5">
                        We couldn&apos;t find that page.
                    </h1>

                    {/* Muted Subtitle matching Home description */}
                    <p className="text-base sm:text-lg text-neutral-500 max-w-md leading-relaxed mb-9">
                        The link you followed may be broken, or the page may have been removed from Online Store.
                    </p>

                    {/* Primary & Secondary Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
                        <Link
                            to="/"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-neutral-950 text-white text-sm font-medium px-7 py-3.5 rounded-lg hover:bg-neutral-800 transition-colors"
                        >
                            <Home className="w-4 h-4" />
                            Back to Home
                        </Link>

                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-neutral-800 text-sm font-medium px-6 py-3.5 rounded-lg border border-neutral-200 hover:bg-neutral-50 hover:border-neutral-300 transition-colors cursor-pointer"
                        >
                            <ArrowLeft className="w-4 h-4" />
                            Go Back
                        </button>
                    </div>

                    {/* Subtle Quick Links Card matching Authentication card styling */}
                    <div className="mt-12 w-full max-w-md border border-neutral-200 rounded-2xl p-5 bg-white text-left">
                        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-neutral-400 mb-3">
                            <Search className="w-3.5 h-3.5" />
                            <span>Popular Destinations</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <Link
                                to="/products"
                                className="px-3 py-2 rounded-lg text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition-colors font-medium"
                            >
                                Explore Products &rarr;
                            </Link>
                            <Link
                                to="/categories"
                                className="px-3 py-2 rounded-lg text-neutral-700 hover:text-neutral-950 hover:bg-neutral-100 transition-colors font-medium"
                            >
                                Browse Categories &rarr;
                            </Link>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Error404;
