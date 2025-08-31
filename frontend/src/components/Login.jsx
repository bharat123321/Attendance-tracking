import React, { useState } from 'react';

const Login = ({ onLogin }) => {
  const [schoolCode , setSchoolcode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    // TODO: Replace with your backend API endpoint
    try {
      const apiBase = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const res = await fetch(`${apiBase}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password,schoolCode })
      });
      if (!res.ok) throw new Error('Login failed');
      const data = await res.json();
      // Store user and token in localStorage
      try {
        const userData = {
        id: data.user.id || Date.now(),
        name: data.user.name || '',
        email: data.user.email || email,
        role: data.user.role,   // 👈 no fallback
        token: data.token 
      };
      
        localStorage.setItem('users', JSON.stringify(userData));
      } catch (e) { /* ignore */ }
      onLogin(data.user);
    } catch (err) {
      setError('Invalid credentials');
    }
  };

  return (
    <div className="flex justify-center items-center min-h-[60vh] w-full">
      <form className="flex flex-col gap-5 w-full max-w-md bg-white border border-gray-200 shadow-xl rounded-xl p-8" onSubmit={handleSubmit}>
        <h2 className="text-3xl font-bold text-indigo-600 mb-2 text-center">Sign In</h2>
        {error && <div className="text-red-500 font-medium mb-2 text-center">{error}</div>}
        
        <div>
          <label className="block text-gray-700 mb-1" htmlFor="login-email">School code</label>
          <input
            id="login-code"
            type="text"
            placeholder="Enter your School code"
            value={schoolCode}
            onChange={e => setSchoolcode(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-gray-700 mb-1" htmlFor="login-email">Email</label>
          <input
            id="login-email"
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-gray-700 mb-1" htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button type="submit" className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 rounded transition">Login</button>
      </form>
    </div>
  );
};

export default Login;
