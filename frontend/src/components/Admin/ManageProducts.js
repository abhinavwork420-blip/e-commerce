import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const ManageProducts = () => {
    const [products, setProducts] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        weight: '',
        color: '',
        size: '',
        category: '',
        stock_quantity: ''
    });
    const [selectedImage, setSelectedImage] = useState(null);

    const token = localStorage.getItem('adminToken');

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/admin/products', {
                headers: { Authorization: `Bearer ${token}` }
            });
            setProducts(response.data);
        } catch (error) {
            toast.error('Failed to fetch products');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const formDataToSend = new FormData();
        formDataToSend.append('productData', JSON.stringify(formData));
        if (selectedImage) {
            formDataToSend.append('image', selectedImage);
        }

        try {
            if (editingProduct) {
                await axios.put(`http://localhost:5000/api/admin/update-product/${editingProduct.id}`, formData, {
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                toast.success('Product updated successfully');
            } else {
                await axios.post('http://localhost:5000/api/admin/add-product', formDataToSend, {
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                });
                toast.success('Product added successfully');
            }
            resetForm();
            fetchProducts();
        } catch (error) {
            toast.error(error.response?.data?.error || 'Operation failed');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                await axios.delete(`http://localhost:5000/api/admin/delete-product/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                toast.success('Product deleted successfully');
                fetchProducts();
            } catch (error) {
                toast.error('Failed to delete product');
            }
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            weight: '',
            color: '',
            size: '',
            category: '',
            stock_quantity: ''
        });
        setSelectedImage(null);
        setEditingProduct(null);
        setShowForm(false);
    };

    return (
        <div>
            <div className="flex justify-between mb-6">
                <h2 className="text-2xl font-bold">Manage Products</h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
                >
                    {showForm ? 'Cancel' : 'Add New Product'}
                </button>
            </div>

            {showForm && (
                <div className="bg-white p-6 rounded-lg shadow mb-6">
                    <h3 className="text-xl font-semibold mb-4">
                        {editingProduct ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Product Name"
                                className="border p-2 rounded"
                                value={formData.name}
                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                required
                            />
                            <input
                                type="number"
                                placeholder="Price"
                                className="border p-2 rounded"
                                value={formData.price}
                                onChange={(e) => setFormData({...formData, price: e.target.value})}
                                required
                            />
                            <input
                                type="text"
                                placeholder="Weight"
                                className="border p-2 rounded"
                                value={formData.weight}
                                onChange={(e) => setFormData({...formData, weight: e.target.value})}
                            />
                            <input
                                type="text"
                                placeholder="Color"
                                className="border p-2 rounded"
                                value={formData.color}
                                onChange={(e) => setFormData({...formData, color: e.target.value})}
                            />
                            <input
                                type="text"
                                placeholder="Size"
                                className="border p-2 rounded"
                                value={formData.size}
                                onChange={(e) => setFormData({...formData, size: e.target.value})}
                            />
                            <input
                                type="text"
                                placeholder="Category"
                                className="border p-2 rounded"
                                value={formData.category}
                                onChange={(e) => setFormData({...formData, category: e.target.value})}
                            />
                            <input
                                type="number"
                                placeholder="Stock Quantity"
                                className="border p-2 rounded"
                                value={formData.stock_quantity}
                                onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})}
                            />
                            <input
                                type="file"
                                accept="image/*"
                                className="border p-2 rounded"
                                onChange={(e) => setSelectedImage(e.target.files[0])}
                            />
                        </div>
                        <textarea
                            placeholder="Description"
                            className="border p-2 rounded w-full"
                            rows="3"
                            value={formData.description}
                            onChange={(e) => setFormData({...formData, description: e.target.value})}
                        />
                        <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                            {editingProduct ? 'Update' : 'Add'} Product
                        </button>
                    </form>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Image</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.map((product) => (
                            <tr key={product.id}>
                                <td className="px-6 py-4">
                                    {product.image_url && (
                                        <img src={`http://localhost:5000${product.image_url}`} alt={product.name} className="h-12 w-12 object-cover rounded" />
                                    )}
                                </td>
                                <td className="px-6 py-4">{product.name}</td>
                                <td className="px-6 py-4">${product.price}</td>
                                <td className="px-6 py-4">{product.stock_quantity}</td>
                                <td className="px-6 py-4 space-x-2">
                                    <button
                                        onClick={() => {
                                            setEditingProduct(product);
                                            setFormData(product);
                                            setShowForm(true);
                                        }}
                                        className="text-blue-600 hover:text-blue-900"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        className="text-red-600 hover:text-red-900"
                                    >
                                        Delete
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ManageProducts;