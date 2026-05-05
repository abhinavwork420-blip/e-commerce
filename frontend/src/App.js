import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AdminLogin from './components/Admin/AdminLogin';
import AdminDashboard from './components/Admin/AdminDashboard';
import CustomerLogin from './components/Customer/CustomerLogin';
import CustomerRegister from './components/Customer/CustomerRegister';
import CustomerDashboard from './components/Customer/CustomerDashboard';
import ProductList from './components/Customer/ProductList';

function App() {
    const isAdminLoggedIn = localStorage.getItem('adminToken');
    const isUserLoggedIn = localStorage.getItem('userToken');

    return (
        <Router>
            <Routes>
                <Route path="/" element={<ProductList />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin/dashboard/*" element={
                    isAdminLoggedIn ? <AdminDashboard /> : <Navigate to="/admin/login" />
                } />
                <Route path="/customer/login" element={<CustomerLogin />} />
                <Route path="/customer/register" element={<CustomerRegister />} />
                <Route path="/customer/dashboard" element={
                    isUserLoggedIn ? <CustomerDashboard /> : <Navigate to="/customer/login" />
                } />
            </Routes>
        </Router>
    );
}

export default App;