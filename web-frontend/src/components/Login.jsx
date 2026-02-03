import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        // Clear any existing token to avoid sending invalid auth headers
        localStorage.removeItem('token');
        try {
            const res = await api.post('token-auth/', { username, password });
            const token = res.data.token;
            localStorage.setItem('token', token);
            // Reload page or force api interceptor update
            window.location.href = '/';
        } catch (err) {
            setError('Invalid credentials');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-industrial-bg text-white">
            <div className="bg-industrial-card p-8 rounded-lg shadow-xl border border-industrial-accent/30 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-industrial-accent">Operator Login</h2>
                {error && <p className="text-red-500 mb-4 text-center">{error}</p>}
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Username</label>
                        <input
                            type="text"
                            className="w-full bg-industrial-bg border border-gray-600 rounded p-2 text-white focus:border-industrial-accent outline-none"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm text-gray-400 mb-1">Password</label>
                        <input
                            type="password"
                            className="w-full bg-industrial-bg border border-gray-600 rounded p-2 text-white focus:border-industrial-accent outline-none"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        type="submit"
                        className="w-full bg-industrial-accent text-black font-bold py-2 rounded hover:bg-opacity-90 transition-colors"
                    >
                        Access Dashboard
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
