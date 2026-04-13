import { useState } from "react";
import { loginUser } from "../api/auth";
import { motion } from "framer-motion";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });
  const [pendingApproval, setPendingApproval] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await loginUser(form);

      // ✅ Save Token
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("role", res.data.user.role);
      // Save user info for certificates and display
      localStorage.setItem("userName", res.data.user.name);
      localStorage.setItem("userEmail", res.data.user.email);
      localStorage.setItem("userId", res.data.user.id);

      const role = res.data.user.role;

      alert("Login Successful ✅");

      // 🔥 Role Based Redirect
      if (role === "admin") {
        window.location.href = "/admin";
      } else if (role === "mentor") {
        window.location.href = "/mentor/dashboard";
      } else {
        window.location.href = "/courses";
      }
    } catch (err) {
      if (err.response?.status === 403) {
        setPendingApproval(true);
      } else {
        alert(err.response?.data?.message || "Login Failed ❌");
      }
    }
  };

  if (pendingApproval) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 transition-colors duration-300">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 dark:opacity-10 mix-blend-soft-light pointer-events-none"></div>
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 shadow-2xl shadow-brand-500/5 dark:shadow-brand-900/20 border border-gray-100 dark:border-gray-700 rounded-3xl p-10 w-full max-w-md relative z-10 text-center"
        >
          <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">Approval Pending</h2>
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed max-w-sm mx-auto mb-8">
            Your Mentor account has been registered successfully, but it requires Admin approval before you can log in. Please check back later!
          </p>
          <button
            onClick={() => setPendingApproval(false)}
            className="w-full bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold py-3 rounded-xl transition-colors"
          >
            Return to Login
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">

      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 dark:opacity-10 mix-blend-soft-light pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-800 shadow-2xl shadow-brand-500/5 dark:shadow-brand-900/20 border border-gray-100 dark:border-gray-700 rounded-3xl p-10 w-full max-w-md relative z-10 transition-all duration-300 hover:shadow-brand-500/10 dark:hover:shadow-brand-900/40"
      >

        <div className="text-center mb-8">
          <span className="text-4xl mb-4 block">👋</span>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight transition-colors">
            Welcome Back
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 transition-colors">Please enter your details to sign in.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
              autoComplete="username"
              required
              className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Password</label>
            <input
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          {/* Button */}
          <button
            type="submit"
            className="mt-4 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white py-3.5 rounded-xl font-semibold shadow-md shadow-brand-500/20 hover:shadow-lg hover:shadow-brand-500/30 hover:-translate-y-0.5 transition-all duration-200"
          >
            Sign In
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400 transition-colors">
          Don't have an account? <a href="/register" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">Sign up</a>
        </p>
      </motion.div>
    </div>
  );
}

export default Login;