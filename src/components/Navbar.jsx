import { useState, memo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { Sun, Moon, Menu, X, Search } from "lucide-react";

function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation(); // 🔥 Forces re-render on route change
  const { theme, toggleTheme } = useTheme();

  const role = localStorage.getItem("role");
  const token = localStorage.getItem("token");
  const userName = localStorage.getItem("userName");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const handleSearch = (e) => {
    if (e.key === "Enter" && searchQuery.trim()) {
      navigate(`/courses?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <motion.nav
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-gray-900/75 border-b border-gray-100 dark:border-gray-800 px-6 py-4 flex items-center gap-8 shadow-sm transition-all duration-300"
    >
      <div className="container mx-auto flex items-center w-full">
        {/* Logo / Brand */}
        <Link to="/" className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600 dark:from-brand-400 dark:to-purple-400 tracking-tight flex items-center">
          <span className="mr-2 text-3xl">🎓</span> LMS
        </Link>

        {/* Links Container */}
        <div className="hidden md:flex items-center gap-8 ml-10">
          <Link to="/courses" className="text-gray-600 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400 font-medium transition-all duration-200">
            Courses
          </Link>

          {/* My Courses: visible only when a student is logged in */}
          {token && role === "student" && (
            <>
              <Link
                to="/my-courses"
                className="text-gray-600 dark:text-gray-300 hover:text-green-600 dark:hover:text-green-400 font-medium transition-all duration-200"
              >
                My Courses
              </Link>
              <Link
                to="/wishlist"
                className="text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 font-medium transition-all duration-200"
              >
                Wishlist
              </Link>
            </>
          )}

          {/* Mentor Links (only for mentor) */}
          {role === "mentor" && (
            <>
              <Link
                to="/mentor/dashboard"
                className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-all duration-200"
              >
                Mentor Dashboard
              </Link>
              <Link
                to="/mentor/comments"
                className="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-all duration-200"
              >
                Comments
              </Link>
            </>
          )}

          {/* Admin Links (only for admin) */}
          {role === "admin" && (
            <>
              <Link
                to="/admin/dashboard"
                className="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-all duration-200"
              >
                Dashboard
              </Link>
              <Link
                to="/admin/users"
                className="text-gray-600 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-all duration-200"
              >
                Users
              </Link>
              <Link
                to="/mentor/comments"
                className="text-gray-600 dark:text-gray-300 hover:text-amber-600 dark:hover:text-amber-400 font-medium transition-all duration-200"
              >
                Comments
              </Link>
              <Link
                to="/admin/add-course"
                className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 font-medium transition-all duration-200"
              >
                Add Course
              </Link>
            </>
          )}
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Profile / Auth Buttons */}
        <div className="flex items-center gap-5 relative">
          
          {/* 🔍 Global Search Bar */}
          <div className="hidden lg:flex items-center bg-gray-100 dark:bg-gray-800 rounded-full px-4 py-1.5 border border-gray-200 dark:border-gray-700 focus-within:ring-2 focus-within:ring-brand-500/50 transition-all">
            <Search className="w-4 h-4 text-gray-500 mr-2" />
            <input
              type="text"
              placeholder="Search courses..."
              className="bg-transparent border-none focus:outline-none text-sm w-40 xl:w-60 text-gray-700 dark:text-gray-200 placeholder-gray-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
            />
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors mr-2"
            aria-label="Toggle Dark Mode"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>

          {token ? (
            <>
              <span className="text-gray-700 dark:text-gray-200 font-medium hidden md:inline-block bg-gray-100/50 dark:bg-gray-800/50 px-4 py-1.5 rounded-full border border-gray-200/50 dark:border-gray-700/50">
                👋 Hello, <span className="font-semibold text-brand-700 dark:text-brand-400">{userName || (role === "admin" ? "Admin" : "Student")}</span>
              </span>
              <Link
                to="/profile"
                className="text-gray-600 hover:text-brand-600 font-medium transition-all duration-200"
              >
                Profile
              </Link>
              <button
                onClick={handleLogout}
                className="bg-red-50 hover:bg-red-100 text-red-600 px-5 py-2 rounded-full font-semibold transition-all duration-200 shadow-sm"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-600 hover:text-brand-600 font-medium transition-all duration-200"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white px-6 py-2 rounded-full font-semibold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 hidden md:block"
              >
                Register
              </Link>
            </>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 transition-colors"
            aria-label="Toggle Mobile Menu"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden absolute top-full left-0 right-0 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 shadow-lg overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-4">
              <Link to="/courses" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-600 dark:text-gray-300 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                Courses
              </Link>

              {token && role === "student" && (
                <>
                  <Link to="/my-courses" onClick={() => setIsMobileMenuOpen(false)} className="text-green-600 dark:text-green-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    My Courses
                  </Link>
                  <Link to="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="text-red-600 dark:text-red-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Wishlist
                  </Link>
                </>
              )}

              {role === "mentor" && (
                <>
                  <Link to="/mentor/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="text-blue-600 dark:text-blue-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Mentor Dashboard
                  </Link>
                  <Link to="/mentor/comments" onClick={() => setIsMobileMenuOpen(false)} className="text-amber-600 dark:text-amber-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Comments
                  </Link>
                </>
              )}

              {role === "admin" && (
                <>
                  <Link to="/admin/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="text-amber-600 dark:text-amber-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Dashboard
                  </Link>
                  <Link to="/admin/users" onClick={() => setIsMobileMenuOpen(false)} className="text-blue-600 dark:text-blue-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Users
                  </Link>
                  <Link to="/mentor/comments" onClick={() => setIsMobileMenuOpen(false)} className="text-amber-600 dark:text-amber-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Comments
                  </Link>
                  <Link to="/admin/add-course" onClick={() => setIsMobileMenuOpen(false)} className="text-purple-600 dark:text-purple-400 font-medium px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                    Add Course
                  </Link>
                </>
              )}

              {/* Mobile Auth Actions */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-4 mt-2">
                {!token ? (
                  <Link
                    to="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex justify-center bg-gradient-to-r from-brand-600 to-brand-500 text-white px-6 py-3 rounded-xl font-semibold w-full"
                  >
                    Register
                  </Link>
                ) : null}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

export default memo(Navbar);