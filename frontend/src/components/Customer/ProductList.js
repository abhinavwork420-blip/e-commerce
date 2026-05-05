import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ProductList = () => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState([]);
    const [showCart, setShowCart] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [categories, setCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('all');

    useEffect(() => {
        fetchProducts();
        loadCart();
    }, [selectedCategory]);

    const fetchProducts = async () => {
        try {
            const url = selectedCategory === 'all' 
                ? 'http://localhost:5000/api/products'
                : `http://localhost:5000/api/products/category/${selectedCategory}`;
            const response = await axios.get(url);
            setProducts(response.data);
            
            // Extract unique categories
            const uniqueCategories = ['all', ...new Set(response.data.map(p => p.category).filter(Boolean))];
            setCategories(uniqueCategories);
        } catch (error) {
            toast.error('Failed to fetch products');
        }
    };

    const loadCart = () => {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            setCart(JSON.parse(savedCart));
        }
    };

    const saveCart = (newCart) => {
        localStorage.setItem('cart', JSON.stringify(newCart));
        setCart(newCart);
    };

    const addToCart = (product) => {
        const existingItem = cart.find(item => item.id === product.id);
        if (existingItem) {
            const updatedCart = cart.map(item =>
                item.id === product.id
                    ? { ...item, quantity: item.quantity + 1 }
                    : item
            );
            saveCart(updatedCart);
        } else {
            saveCart([...cart, { ...product, quantity: 1 }]);
        }
        toast.success('Added to cart!');
    };

    const updateQuantity = (productId, change) => {
        const updatedCart = cart.map(item => {
            if (item.id === productId) {
                const newQuantity = item.quantity + change;
                if (newQuantity <= 0) return null;
                return { ...item, quantity: newQuantity };
            }
            return item;
        }).filter(item => item !== null);
        saveCart(updatedCart);
    };

    const removeFromCart = (productId) => {
        const updatedCart = cart.filter(item => item.id !== productId);
        saveCart(updatedCart);
        toast.success('Removed from cart');
    };

    const getCartTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
    };

    const getCartCount = () => {
        return cart.reduce((sum, item) => sum + item.quantity, 0);
    };

    const handleCheckout = () => {
        const userToken = localStorage.getItem('userToken');
        if (!userToken) {
            toast.error('Please login to checkout');
            setTimeout(() => {
                window.location.href = '/customer/login';
            }, 1500);
            return;
        }
        // Store cart for checkout
        localStorage.setItem('checkoutCart', JSON.stringify(cart));
        window.location.href = '/checkout';
    };

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Responsive Navbar */}
            <nav className="bg-white shadow-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        {/* Logo */}
                        <div className="flex items-center">
                            <h1 className="text-xl sm:text-2xl font-bold text-gray-800">🛍️ E-Shop</h1>
                        </div>

                        {/* Desktop Navigation */}
                        <div className="hidden md:flex items-center space-x-6">
                            <button 
                                onClick={() => setSelectedCategory('all')}
                                className={`text-gray-700 hover:text-gray-900 ${selectedCategory === 'all' ? 'font-bold text-blue-600' : ''}`}
                            >
                                All Products
                            </button>
                            {categories.filter(c => c !== 'all').map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`text-gray-700 hover:text-gray-900 ${selectedCategory === cat ? 'font-bold text-blue-600' : ''}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        {/* Right side buttons */}
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => setShowCart(!showCart)}
                                className="relative p-2 rounded-full hover:bg-gray-100"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-1.5 6M17 13l1.5 6M9 21h6M12 21v-6" />
                                </svg>
                                {getCartCount() > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs">
                                        {getCartCount()}
                                    </span>
                                )}
                            </button>
                            
                            {localStorage.getItem('userToken') ? (
                                <button
                                    onClick={() => window.location.href = '/customer/dashboard'}
                                    className="hidden sm:inline-block text-gray-700 hover:text-gray-900"
                                >
                                    My Account
                                </button>
                            ) : (
                                <button
                                    onClick={() => window.location.href = '/customer/login'}
                                    className="hidden sm:inline-block bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                                >
                                    Login
                                </button>
                            )}

                            {/* Mobile menu button */}
                            <button
                                onClick={() => setIsMenuOpen(!isMenuOpen)}
                                className="md:hidden p-2 rounded-md hover:bg-gray-100"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    {isMenuOpen ? (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    ) : (
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                    )}
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* Mobile Navigation Menu */}
                    {isMenuOpen && (
                        <div className="md:hidden py-4 border-t">
                            <div className="flex flex-col space-y-3">
                                <button 
                                    onClick={() => {
                                        setSelectedCategory('all');
                                        setIsMenuOpen(false);
                                    }}
                                    className="text-left px-2 py-1 text-gray-700 hover:bg-gray-100 rounded"
                                >
                                    All Products
                                </button>
                                {categories.filter(c => c !== 'all').map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => {
                                            setSelectedCategory(cat);
                                            setIsMenuOpen(false);
                                        }}
                                        className="text-left px-2 py-1 text-gray-700 hover:bg-gray-100 rounded"
                                    >
                                        {cat}
                                    </button>
                                ))}
                                {!localStorage.getItem('userToken') && (
                                    <button
                                        onClick={() => window.location.href = '/customer/login'}
                                        className="text-left px-2 py-1 bg-blue-600 text-white rounded"
                                    >
                                        Login
                                    </button>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Products Grid */}
                    <div className={`${showCart ? 'lg:w-3/4' : 'w-full'} transition-all duration-300`}>
                        {/* Category filter for mobile */}
                        <div className="md:hidden mb-4 overflow-x-auto">
                            <div className="flex space-x-2 pb-2">
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${selectedCategory === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                                >
                                    All
                                </button>
                                {categories.filter(c => c !== 'all').map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${selectedCategory === cat ? 'bg-blue-600 text-white' : 'bg-white text-gray-700'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Products Grid - Responsive */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-6">
                            {products.map((product) => (
                                <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
                                    {product.image_url && (
                                        <div className="relative pb-[75%] overflow-hidden bg-gray-200">
                                            <img
                                                src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${product.image_url}`}
                                                alt={product.name}
                                                className="absolute inset-0 w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                            />
                                        </div>
                                    )}
                                    <div className="p-4">
                                        <h3 className="font-semibold text-lg text-gray-800 line-clamp-2">{product.name}</h3>
                                        <p className="text-gray-600 text-sm mt-1 line-clamp-2">{product.description}</p>
                                        
                                        <div className="mt-2 space-y-1">
                                            <p className="text-xl font-bold text-green-600">${product.price}</p>
                                            <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                                                {product.weight && <span>⚖️ {product.weight}</span>}
                                                {product.color && <span>🎨 {product.color}</span>}
                                                {product.size && <span>📏 {product.size}</span>}
                                            </div>
                                        </div>
                                        
                                        <button
                                            onClick={() => addToCart(product)}
                                            className="mt-4 w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors duration-200"
                                        >
                                            Add to Cart
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {products.length === 0 && (
                            <div className="text-center py-12">
                                <p className="text-gray-500">No products found in this category.</p>
                            </div>
                        )}
                    </div>

                    {/* Cart Sidebar - Responsive */}
                    {showCart && (
                        <>
                            {/* Mobile cart overlay */}
                            <div className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden" onClick={() => setShowCart(false)}></div>
                            
                            {/* Cart drawer for mobile, sidebar for desktop */}
                            <div className={`fixed inset-y-0 right-0 w-full sm:w-96 bg-white shadow-xl z-50 transform transition-transform duration-300 lg:relative lg:transform-none lg:w-1/4 ${showCart ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
                                <div className="h-full flex flex-col">
                                    <div className="p-4 border-b flex justify-between items-center">
                                        <h2 className="text-xl font-bold">Your Cart</h2>
                                        <button onClick={() => setShowCart(false)} className="lg:hidden p-2 hover:bg-gray-100 rounded">
                                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                            </svg>
                                        </button>
                                    </div>
                                    
                                    <div className="flex-1 overflow-y-auto p-4">
                                        {cart.length === 0 ? (
                                            <p className="text-gray-500 text-center py-8">Your cart is empty</p>
                                        ) : (
                                            <div className="space-y-4">
                                                {cart.map((item) => (
                                                    <div key={item.id} className="border-b pb-4">
                                                        <div className="flex gap-3">
                                                            {item.image_url && (
                                                                <img 
                                                                    src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${item.image_url}`} 
                                                                    alt={item.name}
                                                                    className="w-16 h-16 object-cover rounded"
                                                                />
                                                            )}
                                                            <div className="flex-1">
                                                                <p className="font-semibold text-sm">{item.name}</p>
                                                                <p className="text-sm text-gray-600">${item.price}</p>
                                                                <div className="flex items-center justify-between mt-2">
                                                                    <div className="flex items-center space-x-2">
                                                                        <button
                                                                            onClick={() => updateQuantity(item.id, -1)}
                                                                            className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 flex items-center justify-center"
                                                                        >
                                                                            -
                                                                        </button>
                                                                        <span className="w-8 text-center">{item.quantity}</span>
                                                                        <button
                                                                            onClick={() => updateQuantity(item.id, 1)}
                                                                            className="w-8 h-8 bg-gray-200 rounded-full hover:bg-gray-300 flex items-center justify-center"
                                                                        >
                                                                            +
                                                                        </button>
                                                                    </div>
                                                                    <button
                                                                        onClick={() => removeFromCart(item.id)}
                                                                        className="text-red-600 text-sm"
                                                                    >
                                                                        Remove
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    
                                    {cart.length > 0 && (
                                        <div className="p-4 border-t">
                                            <div className="flex justify-between mb-4">
                                                <span className="font-semibold">Total:</span>
                                                <span className="font-bold text-xl text-green-600">${getCartTotal()}</span>
                                            </div>
                                            <button
                                                onClick={handleCheckout}
                                                className="w-full bg-green-600 text-white py-3 rounded-md hover:bg-green-700 transition-colors"
                                            >
                                                Proceed to Checkout
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductList;