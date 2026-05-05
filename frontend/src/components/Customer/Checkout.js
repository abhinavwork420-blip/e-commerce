import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Checkout = () => {
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [orderData, setOrderData] = useState({
        shipping_address: '',
        payment_method: 'cod'
    });
    const navigate = useNavigate();

    useEffect(() => {
        const savedCart = localStorage.getItem('checkoutCart');
        if (!savedCart) {
            navigate('/');
            return;
        }
        setCart(JSON.parse(savedCart));
    }, [navigate]);

    const getTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0).toFixed(2);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!orderData.shipping_address) {
            toast.error('Please enter shipping address');
            return;
        }

        setLoading(true);
        
        const orderPayload = {
            items: cart.map(item => ({
                product_id: item.id,
                quantity: item.quantity,
                price: item.price
            })),
            shipping_address: orderData.shipping_address,
            payment_method: orderData.payment_method,
            total_amount: getTotal()
        };

        try {
            const token = localStorage.getItem('userToken');
            const response = await axios.post('http://localhost:5000/api/orders/create', orderPayload, {
                headers: { Authorization: `Bearer ${token}` }
            });
            
            toast.success('Order placed successfully!');
            localStorage.removeItem('cart');
            localStorage.removeItem('checkoutCart');
            navigate('/customer/dashboard');
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    if (cart.length === 0) return null;

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Order Summary */}
                    <div className="lg:w-1/3 order-2 lg:order-1">
                        <div className="bg-white rounded-lg shadow p-6 sticky top-4">
                            <h2 className="text-xl font-bold mb-4">Order Summary</h2>
                            <div className="space-y-3 max-h-96 overflow-y-auto">
                                {cart.map((item) => (
                                    <div key={item.id} className="flex gap-3 pb-3 border-b">
                                        {item.image_url && (
                                            <img 
                                                src={`http://localhost:5000${item.image_url}`}
                                                alt={item.name}
                                                className="w-16 h-16 object-cover rounded"
                                            />
                                        )}
                                        <div className="flex-1">
                                            <p className="font-semibold text-sm">{item.name}</p>
                                            <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                                            <p className="text-sm font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="mt-4 pt-4 border-t">
                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total:</span>
                                    <span className="text-green-600">${getTotal()}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Checkout Form */}
                    <div className="lg:w-2/3 order-1 lg:order-2">
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-2xl font-bold mb-6">Checkout</h2>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Shipping Address *
                                    </label>
                                    <textarea
                                        required
                                        rows="3"
                                        className="w-full border rounded-md p-3 focus:ring-blue-500 focus:border-blue-500"
                                        value={orderData.shipping_address}
                                        onChange={(e) => setOrderData({...orderData, shipping_address: e.target.value})}
                                        placeholder="Enter your complete shipping address"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Payment Method
                                    </label>
                                    <div className="space-y-2">
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                value="cod"
                                                checked={orderData.payment_method === 'cod'}
                                                onChange={(e) => setOrderData({...orderData, payment_method: e.target.value})}
                                                className="mr-2"
                                            />
                                            Cash on Delivery
                                        </label>
                                        <label className="flex items-center">
                                            <input
                                                type="radio"
                                                value="card"
                                                checked={orderData.payment_method === 'card'}
                                                onChange={(e) => setOrderData({...orderData, payment_method: e.target.value})}
                                                className="mr-2"
                                                disabled
                                            />
                                            Credit Card (Coming Soon)
                                        </label>
                                    </div>
                                </div>

                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => navigate('/')}
                                        className="flex-1 bg-gray-500 text-white py-3 rounded-md hover:bg-gray-600 transition-colors"
                                    >
                                        Back to Cart
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="flex-1 bg-green-600 text-white py-3 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                                    >
                                        {loading ? 'Placing Order...' : 'Place Order'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Checkout;