import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ManageAdmins = () => {
    const [admins, setAdmins] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        email: ''
    });

    const token = localStorage.getItem('adminToken');
    const currentAdminId = parseInt(localStorage.getItem('adminId'));

    useEffect(() => {
        fetchAdmins();
    }, []);

    const fetchAdmins = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/all-admins', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAdmins(response.data);
        } catch (error) {
            toast.error('Failed to fetch admins');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/admin/add-admin', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success('Admin added successfully');
            setFormData({ username: '', password: '', email: '' });
            setShowForm(false);
            fetchAdmins();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to add admin');
        }
    };

    const handleDelete = async (id) => {
        if (id === currentAdminId) {
            toast.error('You cannot delete your own account');
            return;
        }
        
        if (window.confirm('Are you sure you want to remove this admin?')) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/remove-admin/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Admin removed successfully');
                fetchAdmins();
            } catch (error) {
                toast.error('Failed to remove admin');
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between mb-6">
                <h2 className="text-2xl font-bold">Manage Admins</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    {showForm ? 'Cancel' : 'Add New Admin'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <h3 className="text-xl font-semibold mb-4">Add New Admin</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            placeholder="Username"
                            className="border p-2 rounded w-full"
                            value={formData.username}
                            onChange={(e) => setFormData({...formData, username: e.target.value})}
                            required
                        />
                        <input
                            type="email"
                            placeholder="Email"
                            className="border p-2 rounded w-full"
                            value={formData.email}
                            onChange={(e) => setFormData({...formData, email: e.target.value})}
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            className="border p-2 rounded w-full"
                            value={formData.password}
                            onChange={(e) => setFormData({...formData, password: e.target.value})}
                            required
                        />
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                            Add Admin
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Username</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created At</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {admins.map((admin) => (
                            <tr key={admin.id}>
                                <td className="px-6 py-4">{admin.id}</td>
                                <td className="px-6 py-4">
                                    {admin.username}
                                    {admin.id === currentAdminId && <span className="ml-2 text-xs text-green-600">(You)</span>}
                                </td>
                                <td className="px-6 py-4">{admin.email}</td>
                                <td className="px-6 py-4">{new Date(admin.created_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4">
                                    {admin.id !== currentAdminId && (
                                        <button
                                            onClick={() => handleDelete(admin.id)}
                                            className="text-red-600 hover:text-red-900"
                                        >
                                            Remove
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageAdmins;