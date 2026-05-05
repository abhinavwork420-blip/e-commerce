import React, { useState } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminSettings = () => {
    const [settings, setSettings] = useState({
        username: '',
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [isChangingUsername, setIsChangingUsername] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const token = localStorage.getItem('adminToken');

    const handleUsernameChange = async (e) => {
        e.preventDefault();
        if (!settings.username.trim()) {
            toast.error('Username cannot be empty');
            return;
        }

        try {
            await axios.put('http://localhost:5000/api/admin/update-username', 
                { newUsername: settings.username },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Username updated successfully');
            setIsChangingUsername(false);
            setSettings({ ...settings, username: '' });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to update username');
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        
        if (settings.newPassword !== settings.confirmPassword) {
            toast.error('New passwords do not match');
            return;
        }

        if (settings.newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/admin/change-password',
                {
                    oldPassword: settings.currentPassword,
                    newPassword: settings.newPassword
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success('Password changed successfully');
            setIsChangingPassword(false);
            setSettings({
                ...settings,
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            });
        } catch (error) {
            toast.error(error.response?.data?.error || 'Failed to change password');
        }
    };

    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Admin Settings</h2>

            {/* Change Username Section */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">Change Username</h3>
                    {!isChangingUsername && (
                        <button
                            onClick={() => setIsChangingUsername(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Change Username
                        </button>
                    )}
                </div>

                {isChangingUsername && (
                    <form onSubmit={handleUsernameChange} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                New Username
                            </label>
                            <input
                                type="text"
                                className="border p-2 rounded w-full"
                                value={settings.username}
                                onChange={(e) => setSettings({...settings, username: e.target.value})}
                                required
                            />
                        </div>
                        <div className="flex space-x-2">
                            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                                Update Username
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsChangingUsername(false);
                                    setSettings({...settings, username: ''});
                                }}
                                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Change Password Section */}
            <div className="bg-white rounded-lg shadow p-6">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-semibold">Change Password</h3>
                    {!isChangingPassword && (
                        <button
                            onClick={() => setIsChangingPassword(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                        >
                            Change Password
                        </button>
                    )}
                </div>

                {isChangingPassword && (
                    <form onSubmit={handlePasswordChange} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Current Password
                            </label>
                            <input
                                type="password"
                                className="border p-2 rounded w-full"
                                value={settings.currentPassword}
                                onChange={(e) => setSettings({...settings, currentPassword: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                New Password
                            </label>
                            <input
                                type="password"
                                className="border p-2 rounded w-full"
                                value={settings.newPassword}
                                onChange={(e) => setSettings({...settings, newPassword: e.target.value})}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Confirm New Password
                            </label>
                            <input
                                type="password"
                                className="border p-2 rounded w-full"
                                value={settings.confirmPassword}
                                onChange={(e) => setSettings({...settings, confirmPassword: e.target.value})}
                                required
                            />
                        </div>
                        <div className="flex space-x-2">
                            <button type="submit" className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                                Change Password
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsChangingPassword(false);
                                    setSettings({
                                        ...settings,
                                        currentPassword: '',
                                        newPassword: '',
                                        confirmPassword: ''
                                    });
                                }}
                                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default AdminSettings;