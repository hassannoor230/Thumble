import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../services/api.js"; // Import the API service

const Login = () => {
    const navigate = useNavigate();
    const [state, setState] = useState("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError(""); // Clear error when user types
    };

    // Form validation
    const isFormValid = () => {
        if (state === "register" && !formData.name.trim()) {
            setError("Please enter your name");
            return false;
        }
        if (!formData.email.trim()) {
            setError("Please enter your email");
            return false;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError("Please enter a valid email");
            return false;
        }
        if (!formData.password) {
            setError("Please enter a password");
            return false;
        }
        if (formData.password.length < 6) {
            setError("Password must be at least 6 characters");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        
        // Validate form first
        if (!isFormValid()) {
            setLoading(false);
            return;
        }

        setLoading(true);

        try {
            let response;
            
            if (state === "login") {
                // Login
                console.log('Attempting login with:', formData.email);
                response = await authAPI.login({
                    email: formData.email,
                    password: formData.password
                });
                console.log('Login response:', response.data);
            } else {
                // Register
                console.log('Attempting registration with:', formData.email);
                response = await authAPI.register({
                    name: formData.name,
                    email: formData.email,
                    password: formData.password
                });
                console.log('Register response:', response.data);
            }

            // Check if response is successful
            if (response.data && response.data.success && response.data.token) {
                console.log('Auth successful, saving token and redirecting...');
                // Save token and user data
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));

                // Redirect to generate page
                setTimeout(() => {
                    navigate('/genrate');
                }, 100);
            } else {
                const errorMsg = response.data?.message || (state === "login" ? 'Login failed' : 'Registration failed');
                setError(errorMsg);
                console.error('Auth failed:', errorMsg);
            }
        } catch (err) {
            console.error('Auth error caught:', err);
            console.error('Error status:', err.response?.status);
            console.error('Error data:', err.response?.data);
            console.error('Error message:', err.message);
            
            let errorMessage = 'Network error. Please check your connection.';
            
            if (err.response) {
                // Server responded with error status
                if (err.response.status === 400) {
                    errorMessage = err.response.data?.message || 'Invalid email or password';
                } else if (err.response.status === 409) {
                    errorMessage = 'User already exists with this email';
                } else if (err.response.status === 401) {
                    errorMessage = 'Invalid email or password';
                } else if (err.response.status === 500) {
                    errorMessage = 'Server error. Please try again later.';
                } else {
                    errorMessage = err.response.data?.message || 'An error occurred';
                }
            } else if (err.request) {
                // Request made but no response
                console.error('No response from server');
                errorMessage = 'No response from server. Is the backend running?';
            }
            
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* 🔥 SAME GLOBAL BACKGROUND AS APP */}
            <div className="fixed inset-0 overflow-hidden -z-20 pointer-events-none">
                <div className="absolute rounded-full top-80 left-2/5 -translate-x-1/2 size-130 bg-[#D10A8A] blur-[100px]" />
                <div className="absolute rounded-full top-80 right-0 -translate-x-1/2 size-130 bg-[#2E08CF] blur-[100px]" />
                <div className="absolute rounded-full top-0 left-1/2 -translate-x-1/2 size-130 bg-[#F26A06] blur-[100px]" />
            </div>

            {/* 🔐 LOGIN FORM */}
            <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0.8, y: 60 }}
                animate={{ opacity: 0.8, y: 0 }}
                transition={{ duration: 0.6, ease: "easeOut" }}
                className="relative z-10 mx-auto mt-32
             w-full sm:w-96
             text-center
             bg-slate-900/70 backdrop-blur-2xl
             border border-white/15
             shadow-[0_0_60px_rgba(0,0,0,0.6)]
             rounded-2xl px-8"
            >
                <h1 className="text-white text-3xl mt-10 font-medium">
                    {state === "login" ? "Login" : "Sign up"}
                </h1>

                <p className="text-gray-400 text-sm mt-2">
                    Please {state === "login" ? "sign in" : "create an account"} to continue
                </p>

                {/* Error Message */}
                {error && (
                    <div className="mt-4 p-4 bg-red-600/30 border border-red-500 rounded-lg text-red-300 text-sm animate-pulse">
                        <div className="flex items-start gap-2">
                            <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            <div>
                                <p className="font-semibold">Error</p>
                                <p>{error}</p>
                            </div>
                        </div>
                    </div>
                )}

                {/* NAME (REGISTER ONLY) */}
                {state !== "login" && (
                    <div className="flex items-center mt-6 w-full bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all">
                        <input
                            type="text"
                            name="name"
                            placeholder="Name"
                            className="w-full bg-transparent text-white placeholder-white/60 outline-none"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            disabled={loading}
                        />
                    </div>
                )}

                {/* EMAIL */}
                <div className={`flex items-center w-full ${state !== "login" ? "mt-4" : "mt-6"} bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all`}>
                    <input
                        type="email"
                        name="email"
                        placeholder="Email"
                        className="w-full bg-transparent text-white placeholder-white/60 outline-none"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        disabled={loading}
                    />
                </div>

                {/* PASSWORD */}
                <div className="flex items-center mt-4 w-full bg-white/5 ring-2 ring-white/10 focus-within:ring-indigo-500/60 h-12 rounded-full overflow-hidden pl-6 gap-2 transition-all">
                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        className="w-full bg-transparent text-white placeholder-white/60 outline-none"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={loading}
                        minLength={6}
                    />
                </div>

                {state === "login" && (
                    <div className="mt-4 text-left">
                        <button type="button" className="text-sm text-indigo-400 hover:underline">
                            Forgot password?
                        </button>
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading || !formData.email || !formData.password || (state === "register" && !formData.name)}
                    className="mt-3 w-full h-11 rounded-full text-white
                     bg-indigo-600 hover:bg-indigo-500 transition
                     disabled:opacity-50 disabled:cursor-not-allowed
                     flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {state === "login" ? "Logging in..." : "Signing up..."}
                        </>
                    ) : (
                        state === "login" ? "Login" : "Sign up"
                    )}
                </button>

                <p
                    onClick={() => {
                        if (!loading) {
                            setState((prev) => (prev === "login" ? "register" : "login"));
                            setError("");
                            setFormData({ name: "", email: "", password: "" });
                        }
                    }}
                    className={`text-gray-400 text-sm mt-4 mb-10 ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                >
                    {state === "login"
                        ? "Don't have an account?"
                        : "Already have an account?"}
                    <span className="text-indigo-400 hover:underline ml-1">
                        click here
                    </span>
                </p>
            </motion.form>
            <br />
            <br />
            <br />
            <br />
        </>
    );
};

export default Login;
