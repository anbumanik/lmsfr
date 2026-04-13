import { useState } from "react";
import { registerUser } from "../api/auth";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    profileImage: "",
    role: "student",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await registerUser(form);
      alert(res.data.message);

      // ✅ Redirect to login after register
      navigate("/login");

    } catch (err) {
      alert(
        err.response?.data?.message || "Registration Failed ❌"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 transition-colors duration-300">

      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 dark:opacity-10 mix-blend-soft-light pointer-events-none"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white dark:bg-gray-800 shadow-2xl shadow-brand-500/5 dark:shadow-brand-900/20 border border-gray-100 dark:border-gray-700 rounded-3xl p-10 w-full max-w-md relative z-10 transition-all duration-300 hover:shadow-brand-500/10 dark:hover:shadow-brand-900/40"
      >

        <div className="text-center mb-8">
          <span className="text-4xl mb-4 block">✨</span>
          <h2 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight transition-colors">
            Create Account
          </h2>
          <p className="text-gray-500 dark:text-gray-400 mt-2 transition-colors">Join our learning platform today.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">

          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Full Name</label>
            <input
              type="text"
              placeholder="John Doe"
              required
              className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Email Address</label>
            <input
              type="email"
              placeholder="you@example.com"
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
              required
              className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />
          </div>

          {/* Profile Image URL */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Profile Image URL (Optional)</label>
            <input
              type="url"
              placeholder="https://example.com/avatar.jpg"
              className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
              onChange={(e) =>
                setForm({ ...form, profileImage: e.target.value })
              }
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5 ml-1 transition-colors">Join As</label>
            <div className="relative">
              <select
                className="w-full bg-gray-50/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-xl p-3.5 appearance-none focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="student">Student</option>
                <option value="mentor">Mentor</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
              </div>
            </div>
          </div>

          {/* Button */}
          <button
            type="submit"
            className="mt-4 bg-gradient-to-r from-gray-900 dark:from-gray-100 to-gray-800 dark:to-gray-200 hover:from-gray-800 dark:hover:from-white hover:to-gray-700 dark:hover:to-gray-100 text-white dark:text-gray-900 py-3.5 rounded-xl font-semibold shadow-md shadow-gray-900/10 dark:shadow-white/10 hover:shadow-lg hover:shadow-gray-900/20 dark:hover:shadow-white/20 hover:-translate-y-0.5 transition-all duration-200"
          >
            Create Account
          </button>

        </form>

        <p className="mt-8 text-center text-sm text-gray-500 dark:text-gray-400 transition-colors">
          Already have an account? <a href="/login" className="font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400 dark:hover:text-brand-300 transition-colors">Sign in</a>
        </p>

      </motion.div>
    </div>
  );
}

export default Register;