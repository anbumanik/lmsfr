import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-hot-toast";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

function AdminDashboard() {

  const [stats, setStats] = useState(null);
  const [adSetting, setAdSetting] = useState({ adUrl: "", adType: "image", isActive: false });
  const [isSavingAd, setIsSavingAd] = useState(false);
  const token = localStorage.getItem("token");

  /* =====================================================
     ✅ FETCH STATS (WITH TOKEN 🔥)
  ===================================================== */
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/admin/stats",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        setStats(res.data);
      } catch (error) {
        console.log("Stats Fetch Error:", error.response?.data || error);
      }

      // Fetch Ad Settings
      try {
        const adRes = await axios.get("http://localhost:5000/api/settings/landing_ad");
        if (adRes.data && adRes.data.value) {
          setAdSetting(adRes.data.value);
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.log("Ad Settings Fetch Error:", error.response?.data || error);
        }
      }
    };
    fetchStats();
  }, [token]);

  /* ===================================================== */

  if (!stats)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 transition-colors duration-300">
        <div className="flex flex-col items-center gap-4">
          <span className="relative flex h-8 w-8">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-8 w-8 bg-brand-500"></span>
          </span>
          <p className="font-semibold text-gray-500 dark:text-gray-400 animate-pulse transition-colors">Loading Analytics...</p>
        </div>
      </div>
    );

  /* =====================================================
     ✅ HANDLE SAVE AD SETTINGS
  ===================================================== */
  const handleSaveAd = async () => {
    setIsSavingAd(true);
    try {
      await axios.put(
        "http://localhost:5000/api/settings/landing_ad",
        adSetting,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      toast.success("Ad Settings Saved successfully!");
    } catch (error) {
      console.error("Save Ad Error:", error);
      toast.error("Failed to save ad settings");
    } finally {
      setIsSavingAd(false);
    }
  };

  /* ===================================================== */

  const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-gray-900 p-6 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
      <div className="max-w-6xl mx-auto mt-6">
        <motion.h2
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="text-4xl font-extrabold mb-10 text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600 tracking-tight flex items-center gap-3"
        >
          <span>👑</span> Admin Analytics
        </motion.h2>

        {/* 🔥 Stats Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-gradient-to-br from-blue-600 to-blue-500 text-white p-8 rounded-3xl shadow-lg shadow-blue-500/20"
          >
            <h3 className="text-blue-100 font-medium mb-2">Total Students</h3>
            <h1 className="text-5xl font-extrabold tracking-tight">
              {stats.totalStudents}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-gradient-to-br from-green-600 to-green-500 text-white p-8 rounded-3xl shadow-lg shadow-green-500/20"
          >
            <h3 className="text-green-100 font-medium mb-2">Total Enrollments</h3>
            <h1 className="text-5xl font-extrabold tracking-tight">
              {stats.totalEnrollments}
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="bg-gradient-to-br from-purple-600 to-purple-500 text-white p-8 rounded-3xl shadow-lg shadow-purple-500/20"
          >
            <h3 className="text-purple-100 font-medium mb-2">Total Revenue</h3>
            <h1 className="text-5xl font-extrabold tracking-tight">
              ₹ {stats.totalRevenue}
            </h1>
          </motion.div>

        </div>

        {/* 🔥 Charts Section */}
        <div className="grid md:grid-cols-2 gap-8">

          {/* Revenue Bar Chart */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl shadow-brand-500/5 dark:shadow-brand-900/10 border border-gray-100 dark:border-gray-700 flex flex-col transition-colors duration-300"
          >
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Revenue per Course</h3>
            <div className="flex-1 min-h-[300px]">
              {stats.revenueChartData && stats.revenueChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.revenueChartData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" strokeOpacity={0.5} />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} dy={10} angle={-15} textAnchor="end" />
                    <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6B7280', fontSize: 12 }} tickFormatter={(value) => `₹${value}`} />
                    <Tooltip cursor={{ fill: 'rgba(243, 244, 246, 0.4)' }} formatter={(value) => `₹${value}`} contentStyle={{ borderRadius: '12px', border: 'none', background: 'rgba(255, 255, 255, 0.9)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', color: '#1F2937' }} />
                    <Bar dataKey="Revenue" fill="#4F46E5" radius={[6, 6, 0, 0]} maxBarSize={50}>
                      {stats.revenueChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">No revenue data yet</div>
              )}
            </div>
          </motion.div>

          {/* Enrollments Pie Chart */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl shadow-brand-500/5 dark:shadow-brand-900/10 border border-gray-100 dark:border-gray-700 flex flex-col transition-colors duration-300"
          >
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Enrollment Distribution</h3>
            <div className="flex-1 min-h-[300px]">
              {stats.enrollmentChartData && stats.enrollmentChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.enrollmentChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      stroke="none"
                    >
                      {stats.enrollmentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', background: 'rgba(255, 255, 255, 0.9)', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', color: '#1F2937' }} />
                    <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ color: '#9CA3AF' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-gray-400 dark:text-gray-500">No enrollment data yet</div>
              )}
            </div>
          </motion.div>

        </div>

        {/* 🔥 Ad Management Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-12 bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl shadow-brand-500/5 dark:shadow-brand-900/10 border border-gray-100 dark:border-gray-700 transition-colors duration-300"
        >
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6 flex items-center gap-2">
            <span>📢</span> Landing Page Ad Banner
          </h3>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Ad Media URL</label>
                <input
                  type="text"
                  value={adSetting.adUrl}
                  onChange={(e) => setAdSetting({ ...adSetting, adUrl: e.target.value })}
                  placeholder="https://example.com/ad.jpg or .mp4"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">Provide a valid image (jpg, png, webp) or video (mp4, webm) URL.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Ad Type</label>
                <select
                  value={adSetting.adType}
                  onChange={(e) => setAdSetting({ ...adSetting, adType: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-brand-500 transition-all dark:text-white"
                >
                  <option value="image">Image Display</option>
                  <option value="video">Auto-playing Video</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActiveAd"
                  checked={adSetting.isActive}
                  onChange={(e) => setAdSetting({ ...adSetting, isActive: e.target.checked })}
                  className="w-5 h-5 rounded text-brand-600 focus:ring-brand-500 dark:bg-gray-900 border-gray-300 dark:border-gray-600"
                />
                <label htmlFor="isActiveAd" className="font-semibold text-gray-700 dark:text-gray-300 cursor-pointer">
                  Enable Ad on Landing Page
                </label>
              </div>

              <button
                onClick={handleSaveAd}
                disabled={isSavingAd}
                className="mt-4 px-8 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold shadow-lg shadow-brand-500/30 transition-all disabled:opacity-50"
              >
                {isSavingAd ? "Saving..." : "Save Ad Settings"}
              </button>
            </div>

            <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-800 flex items-center justify-center min-h-[250px] overflow-hidden relative">
              {!adSetting.adUrl ? (
                <p className="text-gray-400 font-medium">Preview will appear here</p>
              ) : adSetting.adType === "video" ? (
                <video src={adSetting.adUrl} autoPlay loop muted playsInline className="max-w-full max-h-[300px] object-contain rounded-lg shadow-sm" />
              ) : (
                <img src={adSetting.adUrl} alt="Ad Preview" className="max-w-full max-h-[300px] object-contain rounded-lg shadow-sm" />
              )}
              {!adSetting.isActive && adSetting.adUrl && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-2xl backdrop-blur-sm">
                  <span className="bg-red-500 text-white px-4 py-1.5 rounded-full font-bold text-sm shadow-md">Currently Inactive</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}

export default AdminDashboard;