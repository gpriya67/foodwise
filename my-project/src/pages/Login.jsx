import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Loader2,
  Eye,
  EyeOff,
  UtensilsCrossed,
  Phone,
  Leaf,
  ArrowRight,
} from "lucide-react";

import { loginStudent, registerStudent } from "../api/auth.api";

const FOOD_IMAGE = "/assets/Chicken briyani.png";

const Login = () => {
  const [isRegister, setIsRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phoneNumber") {
      const phone = value.replace(/\D/g, "").slice(0, 10);
      setForm((prev) => ({ ...prev, phoneNumber: phone }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
    const phoneRegex = /^[0-9]{10}$/;
    if (!emailRegex.test(form.email.trim())) {
      toast.error("Please enter a valid Gmail address ending with @gmail.com");
      return;
    }
    if (isRegister && !phoneRegex.test(form.phoneNumber)) {
      toast.error("Phone number must contain exactly 10 digits");
      return;
    }
    setLoading(true);
    try {
      if (isRegister) {
        const result = await registerStudent({
          name: form.name.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
        });
        if (result.success) {
          toast.success("Registration successful!");
          setForm({
            name: "",
            email: form.email,
            phoneNumber: "",
            password: "",
          });
          setIsRegister(false);
        } else {
          toast.error(result.message || "Registration failed");
        }
        return;
      }

      const result = await loginStudent({
        email: form.email.trim(),
        password: form.password,
      });

      if (result.success) {
        localStorage.setItem("token", result.token);
        localStorage.setItem("user", JSON.stringify(result.user));
        toast.success("Login successful!");
        if (result.user.role?.toLowerCase() === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/book");
        }
      } else {
        toast.error(result.message || "Login failed");
      }
    } catch (err) {
      console.error("Authentication error:", err);

      toast.error(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    setIsRegister((prev) => !prev);
    setShowPassword(false);
  };

  const inputClass =
    "w-full px-4 py-3 border border-rose-100 bg-white rounded-xl outline-none text-sm focus:border-secondary focus:ring-2 focus:ring-red-100 transition";
  const labelClass =
    "flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2";

  return (
    <div className="min-h-screen text-[#211B1B] mt-20">
      <div className="max-w-8xl mx-auto px-4 sm:px-6 md:px-8 py-8 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 lg:gap-6 items-stretch">
          <div className="hidden lg:flex flex-col bg-white border border-rose-100 rounded-3xl p-5 shadow-sm">
            <div className="rounded-2xl overflow-hidden h-72 bg-gradient-to-br from-amber-100 via-rose-100 to-emerald-100 flex items-center justify-center">
              {FOOD_IMAGE ? (
                <img
                  src="/assets/Chicken briyani.png"
                  alt="Freshly prepared canteen meal"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-7xl">🍛</span>
              )}
            </div>

            <h2 className="text-2xl xl:text-3xl font-bold text-slate-900 mt-6 leading-tight">
              Reserve your meal before the kitchen fires up.
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Sign in to book daily slots, customize your portions, and pick up
              with a single token.
            </p>

            <div className="mt-auto pt-6">
              <div className="flex items-center gap-3 bg-emerald-100 rounded-2xl p-4">
                <div className="w-10 h-10 shrink-0 rounded-lg bg-emerald-700 flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-900">
                    Zero food waste
                  </p>
                  <p className="text-xs text-emerald-800">
                    Pre-booked meals mean the kitchen cooks only what is needed.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-rose-100 rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col justify-center">
            <div className="inline-flex self-start bg-rose-50/70 border border-rose-100 rounded-full p-1 mb-6">
              <button
                type="button"
                onClick={() => isRegister && handleToggle()}
                className={`px-5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                  !isRegister
                    ? "bg-secondary text-white shadow-sm"
                    : "text-slate-700 hover:text-secondary"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => !isRegister && handleToggle()}
                className={`px-5 py-1.5 rounded-full text-sm font-semibold transition cursor-pointer ${
                  isRegister
                    ? "bg-secondary text-white shadow-sm"
                    : "text-slate-700 hover:text-secondary"
                }`}
              >
                Create Account
              </button>
            </div>

            <div className="mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary/10 rounded-xl flex items-center justify-center lg:hidden">
                  <UtensilsCrossed className="w-5 h-5 text-secondary" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                  {isRegister ? "Create Account" : "Welcome back"}
                </h2>
              </div>

              <p className="text-sm text-slate-500 mt-1">
                {isRegister
                  ? "Sign up to start booking meals"
                  : "Login to access your dashboard"}
              </p>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              {isRegister && (
                <div>
                  <label className={labelClass}>
                    <User size={14} />
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="new-password"
                    placeholder="Enter your name"
                    required
                    className={inputClass}
                  />
                </div>
              )}

              {isRegister && (
                <div>
                  <label className={labelClass}>
                    <Phone size={14} />
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={form.phoneNumber}
                    onChange={handleChange}
                    autoComplete="new-password"
                    maxLength={10}
                    placeholder="Enter your phone number"
                    required
                    inputMode="numeric"
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className={labelClass}>
                  <Mail size={14} />
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  autoComplete="new-password"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>
                  <Lock size={14} />
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    className={`${inputClass} pr-12`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-secondary hover:bg-red-700 text-white font-semibold py-3.5 rounded-full transition shadow-lg shadow-red-200 cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {isRegister ? "Creating Account..." : "Logging in..."}
                  </>
                ) : (
                  <>
                    {isRegister ? <UserPlus size={18} /> : <LogIn size={18} />}
                    {isRegister ? "Create Account" : "Sign in to FoodWise"}
                    {!isRegister && <ArrowRight size={16} />}
                  </>
                )}
              </button>
            </form>

            <div className="text-center mt-6 pt-5 border-t border-rose-100">
              <p className="text-sm text-slate-500">
                {isRegister
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <button
                  type="button"
                  onClick={handleToggle}
                  className="text-secondary font-semibold hover:underline cursor-pointer"
                >
                  {isRegister ? "Login" : "Sign Up"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
