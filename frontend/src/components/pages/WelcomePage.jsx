
const WelcomePage = () => {
    const categories = [
        "Electronics",
        "Fashion",
        "Accessories",
        "Home & Living",
    ];

    const products = [
        {
            id: 1,
            name: "Wireless Headphones",
            price: "₹1,999",
            image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
        },
        {
            id: 2,
            name: "Smart Watch",
            price: "₹2,499",
            image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
        },
        {
            id: 3,
            name: "Sneakers",
            price: "₹1,799",
            image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500",
        },
        {
            id: 4,
            name: "Backpack",
            price: "₹999",
            image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500",
        },
    ];

    return (
        <div className="min-h-screen bg-white text-neutral-900 dark:bg-[#151515] dark:text-white">

            {/* Navbar */}
            <nav className="flex items-center justify-between px-6 md:px-12 py-5 border-b border-neutral-200 dark:border-neutral-800">
                <h1 className="text-2xl font-bold">
                    Online Store<span className="text-neutral-400">.</span>
                </h1>

                <div className="hidden md:flex gap-8 text-sm text-neutral-500 dark:text-neutral-300">
                    <a href="/">Home</a>
                    <a href="#categories">Categories</a>
                    <a href="#products">Products</a>
                    <a href="#footer">Contact</a>
                </div>

                <div className="flex items-center gap-4">
                    <a href="/authentication" className="text-sm">
                        Log in
                    </a>

                    <a
                        href="/authentication"
                        className="bg-black text-white dark:bg-white dark:text-black px-5 py-2 rounded-lg text-sm"
                    >
                        Sign up
                    </a>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="px-6 md:px-12 py-20 md:py-32 text-center">
                <p className="text-sm text-neutral-500 mb-4">
                    WELCOME TO ONLINE STORE
                </p>

                <h2 className="text-4xl md:text-6xl font-bold max-w-3xl mx-auto leading-tight">
                    Everything you need, all in one place.
                </h2>

                <p className="text-neutral-500 mt-6 max-w-xl mx-auto">
                    Discover quality products, explore new collections
                    and enjoy a simple shopping experience.
                </p>

                <a
                    href="#products"
                    className="inline-block mt-8 bg-black text-white dark:bg-white dark:text-black px-8 py-3 rounded-lg"
                >
                    Explore Products →
                </a>
            </section>

            {/* Categories */}
            <section id="categories" className="px-6 md:px-12 py-12">
                <h2 className="text-2xl font-bold mb-8">
                    Shop by Category
                </h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {categories.map((category) => (
                        <div
                            key={category}
                            className="border border-neutral-200 dark:border-neutral-800 rounded-xl p-8 text-center hover:bg-neutral-100 dark:hover:bg-neutral-800 transition"
                        >
                            <h3 className="font-medium">{category}</h3>
                        </div>
                    ))}
                </div>
            </section>

            {/* Featured Products */}
            <section id="products" className="px-6 md:px-12 py-16">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold">
                            Featured Products
                        </h2>
                        <p className="text-sm text-neutral-500 mt-2">
                            Explore some of our popular products.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="border border-neutral-200 dark:border-neutral-800 rounded-xl overflow-hidden"
                        >
                            <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-56 object-cover"
                            />

                            <div className="p-4">
                                <h3 className="font-medium">{product.name}</h3>

                                <p className="text-neutral-500 mt-2">
                                    {product.price}
                                </p>

                                <button className="w-full mt-4 border border-neutral-300 dark:border-neutral-700 rounded-lg py-2 text-sm hover:bg-neutral-100 dark:hover:bg-neutral-800 transition">
                                    View Product
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Footer */}
            <footer
                id="footer"
                className="border-t border-neutral-200 dark:border-neutral-800 px-6 md:px-12 py-8"
            >
                <div className="flex flex-col md:flex-row justify-between gap-4">
                    <h2 className="font-bold text-lg">Online Store.</h2>

                    <p className="text-sm text-neutral-500">
                        © 2026 Online Store. All rights reserved.
                    </p>
                </div>
            </footer>

        </div>
    );
};

export default WelcomePage;
