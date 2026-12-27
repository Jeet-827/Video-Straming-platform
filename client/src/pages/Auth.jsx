
import { useState } from "react";
import axios from "axios";
import { Mail, Lock, User, Eye, EyeOff, Flame, AlertCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import { setToken, setUserData } from "../store/sclices/userSclice";
import { useNavigate } from "react-router-dom";
const BACKEND_URI = import.meta.env.VITE_BACKEND_URI || "http://localhost:4000/api/v1";

function Auth() {

    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    const isLogin = mode === "login";
    const dispatch = useDispatch()
    const switchMode = () => {
        setMode(isLogin ? "register" : "login");
        setMessage({ type: "", text: "" });
        setPassword("");
        setConfirmPassword("");
    };
    const navigate = useNavigate()
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isLogin && !name.trim()) {
            return setMessage({ type: "error", text: "Please enter your name." });
        }

        if (!/^\S+@\S+\.\S+$/.test(email)) {
            return setMessage({ type: "error", text: "Enter a valid email." });
        }

        if (password.length < 6) {
            return setMessage({ type: "error", text: "Password must be at least 6 characters." });
        }

        if (!isLogin && password !== confirmPassword) {
            return setMessage({ type: "error", text: "Passwords do not match." });
        }

        setLoading(true);
        setMessage({ type: "", text: "" });

        try {
            const url = isLogin ? `${BACKEND_URI}/auth/login` : `${BACKEND_URI}/auth/register`;

            const data = isLogin ? { email, password } : { username: name.trim(), email, password };

            const res = await axios.post(url, data, { withCredentials: true });
            dispatch(setToken(res.data.accessToken))
            dispatch(setUserData(res.data.user))
            setMessage({
                type: "success",
                text: isLogin ? "Welcome back!" : "Account created successfully!"
            });
            navigate('/')
        } catch (error) {
            setMessage({
                type: "error",
                text: error.response?.data?.message || "Something went wrong."
            });

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 bg-stone-50">

            <div className="w-full max-w-md">


                <div className="text-center mb-8">

                    <div className="inline-flex bg-orange-50 text-ember p-4 rounded-2xl mb-4">
                        <Flame size={32} />
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold font-heading text-stone-900">
                        {isLogin ? "Welcome back" : "Join Ember"}
                    </h1>

                    <p className="text-sm text-stone-500 mt-1">
                        {isLogin
                            ? "Sign in to continue to Ember."
                            : "Create an account to start sharing your videos."}
                    </p>

                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8">

                    {/* Tabs */}
                    <div className="grid grid-cols-2 bg-stone-100 rounded-xl p-1 mb-6">

                        <button
                            type="button"
                            onClick={() => mode !== "login" && switchMode()}
                            className={`py-2 text-sm font-semibold rounded-lg transition ${isLogin
                                ? "bg-white text-ember shadow-sm"
                                : "text-stone-500 hover:text-stone-700"
                                }`}
                        >
                            Sign In
                        </button>

                        <button
                            type="button"
                            onClick={() => mode === "login" && switchMode()}
                            className={`py-2 text-sm font-semibold rounded-lg transition ${!isLogin
                                ? "bg-white text-ember shadow-sm"
                                : "text-stone-500 hover:text-stone-700"
                                }`}
                        >
                            Register
                        </button>

                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                    Full Name
                                </label>

                                <div className="relative">
                                    <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />

                                    <input
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Your name"
                                        className="w-full border border-stone-200 bg-stone-50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                Email
                            </label>

                            <div className="relative">
                                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    className="w-full border border-stone-200 bg-stone-50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                Password
                            </label>

                            <div className="relative">

                                <div className="relative">
                                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="At least 6 characters"
                                        autoComplete={isLogin ? "current-password" : "new-password"}
                                        className="w-full border border-stone-200 bg-stone-50 rounded-xl pl-10 pr-10 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>

                            </div>
                        </div>

                        {/* Confirm Password */}
                        {!isLogin && (
                            <div>
                                <label className="block text-sm font-semibold text-stone-700 mb-1.5">
                                    Confirm Password
                                </label>

                                <div className="relative">
                                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />

                                    <input
                                        type={showPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter password"
                                        className="w-full border border-stone-200 bg-stone-50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 outline-none focus:bg-white focus:border-ember focus:ring-2 focus:ring-orange-100 transition"
                                    />
                                </div>
                            </div>
                        )}

                        {/* Message */}
                        {message.text && (
                            <div className={`flex items-start gap-2 px-4 py-3 rounded-xl text-sm border ${message.type === "error"
                                ? "bg-red-50 border-red-200 text-red-600"
                                : "bg-orange-50 border-orange-200 text-orange-700"
                                }`}>

                                {message.type === "error" && (
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />
                                )}

                                <span>{message.text}</span>
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-ember hover:bg-orange-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl shadow-sm transition"
                        >
                            {loading
                                ? "Please wait..."
                                : isLogin ? "Sign In" : "Create Account"}
                        </button>

                    </form>

                    <p className="text-center text-sm text-stone-500 mt-6">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}

                        <button
                            type="button"
                            onClick={switchMode}
                            className="font-semibold text-ember hover:text-orange-600"
                        >
                            {isLogin ? "Register" : "Sign in"}
                        </button>
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Auth;
