import React from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import ManageProducts from './ManageProducts';
import ManageAdmins from './ManageAdmins';
import AdminSettings from './AdminSettings';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminId');
        toast.success('Logged out successfully');
        navigate('/admin/login');
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <nav className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between h-16">
                        <div className="flex">
                            <div className="flex-shrink-0 flex items-center">
                                <h1 className="text-xl font-bold">Admin Dashboard</h1>
                            </div>
                            <div className="ml-6 flex space-x-8">
                                <Link to="/admin/dashboard/products" className="inline-flex items-center px-1 pt-1 text-gray-900">
                                    Products
                                </Link>
                                <Link to="/admin/dashboard/admins" className="inline-flex items-center px-1 pt-1 text-gray-900">
                                    Admins
                                </Link>
                                <Link to="/admin/dashboard/settings" className="inline-flex items-center px-1 pt-1 text-gray-900">
                                    Settings
                                </Link>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <button
                                onClick={handleLogout}
                                className="ml-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <div className="max-w-7xl mx-auto py-6 px-4">
                <Routes>
                    <Route path="/products" element={<ManageProducts />} />
                    <Route path="/admins" element={<ManageAdmins />} />
                    <Route path="/settings" element={<AdminSettings />} />
                    <Route path="/" element={<ManageProducts />} />
                </Routes>
            </div>
        </div>
    );
};

export default AdminDashboard;