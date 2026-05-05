import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const CustomerDashboard = () => {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});

    const token = localStorage.getItem('userToken');
    const userId = localStorage.getItem('userId');

    useEffect(() => {
        fetchUserProfile();
        fetchUserOrders();
    }, []);

    const fetchUserProfile = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/users/profile', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(response.data);
            setFormData(response.data);
        } catch (error) {
            toast.error('Failed to fetch profile');
        }
    };

    const fetchUserOrders = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/users/orders', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setOrders(response.data);
        } catch (error) {
            toast.error('Failed to fetch orders');
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.put('http://localhost:5000/api/users/profile', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUser(response.data.user);
            setIsEditing(false);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error('Failed to update profile');
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('userToken');
        localStorage.removeItem('userId');
        localStorage.removeItem('userName');
        window.location.href = '/';
    };

    if (!user) return <div className="text-center py-10">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-bold">Welcome, {user.full_name}!</h1>
                        </div>
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => window.location.href = '/'}
                                className="text-gray-700 hover:text-gray-900"
                            >
                                Shop
                            </button>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto py-6 px-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Section */}
                    <div className="md:col-span-1">
                        <div className="bg-white rounded-lg shadow p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-bold">My Profile</h2>
                                <button
                                    onClick={() => setIsEditing(!isEditing)}
                                    className="text-blue-600 hover:text-blue-800"
                                >
                                    {isEditing ? 'Cancel' : 'Edit'}
                                </button>
                            </div>
                            
                            {isEditing ? (
                                <form onSubmit={handleUpdateProfile} className="space-y-3">
                                    <input
                                        type="text"
                                        placeholder="Full Name"
                                        className="border p-2 rounded w-full"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({...formData, full_name: e.target.value})}
                                        required
                                    />
                                    <input
                                        type="tel"
                                        placeholder="Phone"
                                        className="border p-2 rounded w-full"
                                        value={formData.phone || ''}
                                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                    />
                                    <textarea
                                        placeholder="Address"
                                        className="border p-2 rounded w-full"
                                        rows="2"
                                        value={formData.address || ''}
                                        onChange={(e) => setFormData({...formData, address: e.target.value})}
                                    />
                                    <input
                                        type="text"
                                        placeholder="City"
                                        className="border p-2 rounded w-full"
                                        value={formData.city || ''}
                                        onChange={(e) => setFormData({...formData, city: e.target.value})}
                                    />
                                    <input
                                        type="text"
                                        placeholder="State"
                                        className="border p-2 rounded w-full"
                                        value={formData.state || ''}
                                        onChange={(e) => setFormData({...formData, state: e.target.value})}
                                    />
                                    <input
                                        type="text"
                                        placeholder="ZIP Code"
                                        className="border p-2 rounded w-full"
                                        value={formData.zip_code || ''}
                                        onChange={(e) => setFormData({...formData, zip_code: e.target.value})}
                                    />
                                    <input
                                        type="text"
                                        placeholder="Country"
                                        className="border p-2 rounded w-full"
                                        value={formData.country || ''}
                                        onChange={(e) => setFormData({...formData, country: e.target.value})}
                                    />
                                    <button type="submit" className="w-full bg-green-600 text-white py-2 rounded hover:bg-green-700">
                                        Save Changes
                                    </button>
                                </form>
                            ) : (
                                <div className="space-y-2">
                                    <p><strong>Email:</strong> {user.email}</p>
                                    <p><strong>Phone:</strong> {user.phone || 'Not provided'}</p>
                                    <p><strong>Address:</strong> {user.address || 'Not provided'}</p>
                                    {user.city && <p><strong>City:</strong> {user.city}</p>}
                                    {user.state && <p><strong>State:</strong> {user.state}</p>}
                                    {user.zip_code && <p><strong>ZIP:</strong> {user.zip_code}</p>}
                                    {user.country && <p><strong>Country:</strong> {user.country}</p>}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Orders Section */}
                    <div className="md:col-span-2">
                        <div className="bg-white rounded-lg shadow p-6">
                            <h2 className="text-xl font-bold mb-4">My Orders</h2>
                            {orders.length === 0 ? (
                                <p className="text-gray-500">No orders yet.</p>
                            ) : (
                                <div className="space-y-4">
                                    {orders.map((order) => (
                                        <div key={order.id} className="border rounded-lg p-4">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <p className="font-semibold">Order #{order.order_number}</p>
                                                    <p className="text-sm text-gray-600">
                                                        {new Date(order.created_at).toLocaleDateString()}
                                                    </p>
                                                </div>
                                                <span className={`px-2 py-1 rounded text-sm ${
                                                    order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                                    order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                                }`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-sm">Total: ${order.total_amount}</p>
                                            <p className="text-sm">Items: {order.items?.length || 0}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CustomerDashboard;