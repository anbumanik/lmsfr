import { useEffect, useState, useCallback, useMemo, memo } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import { motion } from "framer-motion";
import { Star, Heart, Search, Sliders, SortAsc } from "lucide-react";

function Courses({ fetchMy = false }) {
  const [courses, setCourses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [role] = useState(localStorage.getItem("role"));
  const token = localStorage.getItem("token");
  const location = useLocation();

  // Search parameters from URL
  const queryParams = new URLSearchParams(location.search);
  const q = queryParams.get("q") || "";

  // Gamification State
  const [userStats, setUserStats] = useState({ xp: 0, level: 1, badges: [] });

  /* =====================================================
     ✅ MODAL STATES
  ===================================================== */
  const [openModal, setOpenModal] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    image: null,
  });

  const extractYoutubeId = useCallback((url) => {
    if (!url || typeof url !== 'string') return null;
    const m = url.match(/(?:youtube\.com\/(?:.*v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  }, []);

  const renderMedia = useCallback((course) => {
    const firstObj = course.videos && course.videos.length > 0 && course.videos[0];
    if (!firstObj) return null;

    const firstUrl = firstObj.url || (typeof firstObj === 'string' ? firstObj : null);
    if (!firstUrl) return null;

    const ytId = extractYoutubeId(firstUrl);
    if (ytId) {
      return (
        <div className="w-full h-full rounded-xl overflow-hidden">
          <iframe
            src={`https://www.youtube.com/embed/${ytId}`}
            className="w-full h-full rounded-xl"
            onClick={(e) => e.stopPropagation()}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="Course Video"
          />
        </div>
      );
    }

    return (
      <video
        controls
        className="w-full h-full rounded-xl object-contain bg-black"
        onClick={(e) => e.stopPropagation()}
      >
        <source src={firstUrl} />
      </video>
    );
  }, [extractYoutubeId]);

  /* =====================================================
     ✅ FETCH DATA logic
  ===================================================== */
  const fetchData = useCallback(async () => {
    try {
      if (fetchMy) {
        const res = await axios.get("http://localhost:5000/api/enroll/my-courses", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCourses(res.data);

        // Fetch User Stats for Gamification Widget
        if (token) {
          try {
            const profileRes = await axios.get("http://localhost:5000/api/profile", {
              headers: { Authorization: `Bearer ${token}` }
            });
            if (profileRes.data) {
              setUserStats({
                xp: profileRes.data.xp || 0,
                level: profileRes.data.level || 1,
                badges: profileRes.data.badges || []
              });
            }
          } catch (err) {
            console.error("Error fetching profile for gamification:", err);
          }
        }
      } else {
        // ✅ API Support for Search, Category, and Sorting
        const res = await axios.get("http://localhost:5000/api/course", {
          params: {
            q: q,
            category: selectedCategory,
            sort: sortBy
          }
        });
        setCourses(res.data);

        // Also fetch wishlist if logged in and looking at all courses
        if (token && role === 'student') {
          const wishRes = await axios.get("http://localhost:5000/api/wishlist", {
            headers: { Authorization: `Bearer ${token}` }
          });
          setWishlist(wishRes.data.map(c => c._id));
        }
      }
    } catch (error) {
      console.error("Fetch Data Error:", error);
    }
  }, [fetchMy, token, role, q, selectedCategory, sortBy]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  /* =====================================================
     ✅ WISHLIST TOGGLE
  ===================================================== */
  const toggleWishlist = useCallback(async (courseId, e) => {
    e.stopPropagation();
    if (!token) return alert("Please log in to add to wishlist.");

    try {
      const res = await axios.post(`http://localhost:5000/api/wishlist/toggle/${courseId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWishlist(res?.data?.wishlist?.map(c => c._id) || []);
    } catch (error) {
      console.error("Wishlist error", error);
    }
  }, [token]);

  /* =====================================================
     ✅ ADMIN ACTIONS
  ===================================================== */
  const handleEdit = useCallback((course) => {
    setSelectedCourse(course);
    setFormData({
      title: course.title,
      description: course.description,
      price: course.price,
      image: null,
    });

    setImagePreview(course.image);
    setOpenModal(true);
  }, []);

  const handleImageChange = useCallback((e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, image: file }));
      setImagePreview(URL.createObjectURL(file));
    }
  }, []);

  const handleUpdate = async () => {
    const data = new FormData();
    data.append("title", formData.title);
    data.append("description", formData.description);
    data.append("price", formData.price);

    if (formData.image) {
      data.append("image", formData.image);
    }

    try {
      await axios.put(
        `http://localhost:5000/api/course/${selectedCourse._id}`,
        data
      );

      alert("Course Updated ✅");
      setOpenModal(false);
      fetchData();
    } catch (error) {
      console.log("Update Error:", error);
    }
  };

  const handleDelete = useCallback(async (id) => {
    if (!window.confirm("Delete Course?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/course/${id}`);
      alert("Deleted ✅");
      fetchData();
    } catch (error) {
      console.error("Delete error:", error);
    }
  }, [fetchData]);

  // ✅ Filtered courses is now just the courses state (backend handled)
  const displayCourses = courses;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 md:p-12 font-sans font-medium text-gray-800 dark:text-gray-200 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        
        {/* =====================================================
            ✅ SEARCH INFO (Show what the user searched for)
        ===================================================== */}
        {q && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="mb-6 flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm"
          >
            <Search size={16} />
            Showing results for <span className="font-bold text-brand-600">"{q}"</span>
            <button 
              onClick={() => window.location.assign('/courses')}
              className="ml-2 text-xs text-gray-400 hover:text-brand-500 underline"
            >
              Clear
            </button>
          </motion.div>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-10 gap-4">
          <div>
            <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600 tracking-tight">
              {fetchMy ? "📚 My Learning Path" : "🎓 Explore Courses"}
            </h2>
            {!fetchMy && (
              <div className="flex gap-2 mt-4 overflow-x-auto pb-2 disabled-scrollbar">
                {["All", "General", "Web Development", "Data Science", "Design", "Business", "Marketing"].map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all whitespace-nowrap ${selectedCategory === cat
                      ? "bg-brand-600 text-white shadow-md shadow-brand-500/20"
                      : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                      }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* ✅ Sort By Dropdown */}
            {!fetchMy && (
              <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-3 py-1.5 rounded-full shadow-sm">
                <SortAsc size={14} className="text-gray-400 mr-2" />
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-sm font-semibold text-gray-600 dark:text-gray-300 focus:outline-none cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="rating">Highest Rated</option>
                  <option value="priceAsc">Price: Low to High</option>
                  <option value="priceDesc">Price: High to Low</option>
                </select>
              </div>
            )}
            <span className="text-sm font-semibold text-gray-500 bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 whitespace-nowrap">
              {displayCourses.length} Course{displayCourses.length !== 1 ? "s" : ""}
            </span>
          </div>
        </div>

        {/* =====================================================
            ✅ GAMIFICATION WIDGET (Only on My Courses)
        ===================================================== */}
        {fetchMy && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-10 bg-gradient-to-br from-brand-900 via-brand-800 to-purple-900 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mx-20 -my-20 pointer-events-none"></div>
            <div className="absolute bottom-0 left-10 w-40 h-40 bg-purple-500/20 rounded-full blur-2xl pointer-events-none"></div>

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center justify-center w-24 h-24 rounded-full bg-gradient-to-tr from-yellow-400 to-yellow-600 shadow-[0_0_30px_rgba(250,204,21,0.4)] border-4 border-white/20">
                  <span className="text-xs font-bold text-yellow-100 uppercase tracking-widest mt-1">Lvl</span>
                  <span className="text-4xl font-extrabold text-white leading-none shadow-sm">{userStats.level}</span>
                </div>

                <div className="flex flex-col">
                  <h3 className="text-2xl font-bold mb-1">Your Progress</h3>
                  <div className="text-brand-100 font-medium mb-3 flex items-center gap-2 text-sm">
                    <Star size={16} className="text-yellow-400 fill-yellow-400" />
                    {userStats.xp} Total XP
                  </div>

                  <div className="w-full md:w-64">
                    <div className="flex justify-between text-xs font-semibold text-brand-200 mb-1">
                      <span>Level {userStats.level}</span>
                      <span>Level {userStats.level + 1}</span>
                    </div>
                    <div className="h-2.5 w-full bg-black/20 rounded-full overflow-hidden backdrop-blur-sm shadow-inner">
                      <div
                        className="h-full bg-gradient-to-r from-yellow-400 to-yellow-300 rounded-full"
                        style={{ width: `${(userStats.xp % 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-brand-200 mt-1.5 text-right font-medium">{100 - (userStats.xp % 100)} XP to next level</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-center md:items-end w-full md:w-auto mt-4 md:mt-0">
                <h4 className="text-sm font-bold text-brand-200 uppercase tracking-wider mb-3">Earned Badges</h4>
                <div className="flex gap-3 flex-wrap justify-center md:justify-end">
                  {userStats.badges && userStats.badges.length > 0 ? (
                    userStats.badges.map((badge, idx) => (
                      <div key={idx} className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-xl shadow-lg hover:bg-white/20 transition-colors tooltip cursor-help" title={badge}>
                        <span className="text-xl">
                          {badge === 'Fast Learner' ? '🚀' : badge === 'Dedicated Scholar' ? '🧠' : '👑'}
                        </span>
                        <span className="font-semibold text-sm whitespace-nowrap">{badge}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-brand-200 text-sm italic bg-black/10 px-4 py-2 rounded-lg border border-white/5">
                      Complete videos to earn badges!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* ✅ Render Filtered Courses */}
        <div className="flex flex-col gap-8">
          {displayCourses.map((course, index) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              key={course._id}
              className="flex flex-col md:flex-row bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 shadow-lg shadow-brand-500/5 rounded-3xl overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-brand-500/10 dark:hover:shadow-brand-500/5 transition-all duration-300"
              onClick={() => {
                window.location.assign(`/course/${course._id}`);
              }}
            >
              {/* ✅ Left side: Image or Video */}
              <div className="w-full md:w-2/5 md:min-h-full bg-gray-900 relative group overflow-hidden h-[200px] md:h-auto">
                {fetchMy ? (
                  course.videos && course.videos.length > 0 ? (
                    <div className="w-full h-full flex items-center justify-center bg-black">
                      {renderMedia(course)}
                    </div>
                  ) : course.image ? (
                    <img
                      src={course.image}
                      loading="lazy"
                      alt={course.title}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                  ) : (
                    <div className="flex w-full h-full items-center justify-center text-gray-500">No Media Available</div>
                  )
                ) : (
                  course.image ? (
                    <img
                      src={course.image}
                      loading="lazy"
                      alt={course.title}
                      className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-100 dark:from-gray-700 to-gray-200 dark:to-gray-800 flex items-center justify-center text-gray-400 font-medium">
                      No Image Available
                    </div>
                  )
                )}

                {/* Play Button Overlay for aesthetics on public courses */}
                {!fetchMy && course.image && (
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors flex items-center justify-center pointer-events-none">
                    <div className="w-12 h-12 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg text-brand-600 pl-1 transform group-hover:scale-110 transition-transform">
                      ▶
                    </div>
                  </div>
                )}

                {/* Wishlist Heart Overlay */}
                {!fetchMy && role !== "admin" && (
                  <button
                    onClick={(e) => toggleWishlist(course._id, e)}
                    className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/80 backdrop-blur hover:bg-white shadow-sm transition-all hover:scale-110"
                  >
                    <Heart className={`w-5 h-5 transition-colors ${wishlist.includes(course._id) ? 'fill-red-500 text-red-500' : 'text-gray-400 hover:text-red-500'}`} />
                  </button>
                )}
              </div>

              {/* ✅ Right side: Course Content */}
              <div className="w-full md:w-3/5 p-8 flex flex-col justify-center">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <span className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1 block">
                      {course.category || "General"}
                    </span>
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 group-hover:text-brand-600 transition-colors">
                      {course.title}
                    </h3>
                  </div>
                  <span className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold px-3 py-1 rounded-lg text-sm border border-green-100 dark:border-green-800/50 flex-shrink-0 ml-4">
                    ₹{course.price}
                  </span>
                </div>

                {/* ⭐ Star Rating Display ⭐ */}
                <div className="flex items-center gap-1 mb-4">
                  <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-gray-700 dark:text-gray-300">
                    {course.averageRating ? course.averageRating.toFixed(1) : "0.0"}
                  </span>
                  <span className="text-gray-400 dark:text-gray-500 text-sm ml-1">
                    ({course.numOfReviews || 0} reviews)
                  </span>
                </div>

                <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed mb-6 line-clamp-2">
                  {course.description}
                </p>

                <div className="mt-auto flex items-center justify-between">
                  <button
                    onClick={(e) => { e.stopPropagation(); window.location.assign(`/course/${course._id}`); }}
                    className="text-brand-600 dark:text-brand-400 font-semibold hover:text-brand-700 dark:hover:text-brand-300 flex items-center gap-1 transition-colors"
                  >
                    {fetchMy ? "Continue Learning" : "View Details"} <span className="text-lg">→</span>
                  </button>

                  {/* ✅ ADMIN BUTTONS */}
                  {role === "admin" && (
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => { e.stopPropagation(); handleEdit(course); }}
                        className="bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                      >
                        ✏ Edit
                      </button>

                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(course._id); }}
                        className="bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                      >
                        🗑 Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          {displayCourses.length === 0 && (
            <div className="text-center py-20 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl shadow-sm">
              <div className="text-5xl mb-4">📭</div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">No courses found</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Check back later for new content.</p>
            </div>
          )}
        </div>
      </div>

      {/* =====================================================
          ✅ EDIT MODAL
      ===================================================== */}
      {openModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl w-[90%] md:w-[500px] shadow-2xl border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
              ✏️ Edit Course
            </h2>

            <input
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-3 w-full mb-4 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
              placeholder="Title"
            />

            <textarea
              value={formData.description}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  description: e.target.value,
                })
              }
              className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-3 w-full mb-4 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
              placeholder="Description"
              rows={4}
            />

            <input
              type="number"
              value={formData.price}
              onChange={(e) =>
                setFormData({ ...formData, price: e.target.value })
              }
              className="border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 p-3 w-full mb-4 rounded-xl focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all"
              placeholder="Price"
            />

            <input
              type="file"
              onChange={handleImageChange}
              className="mb-4 text-sm text-gray-500 dark:text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100 dark:file:bg-gray-700 dark:file:text-gray-300"
            />

            {imagePreview && (
              <img
                src={imagePreview}
                className="w-full h-40 object-cover rounded-xl mb-6 shadow-sm"
              />
            )}

            <div className="flex gap-3 justify-end mt-2">
              <button
                onClick={() => setOpenModal(false)}
                className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-xl font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-md transition-colors"
              >
                Update Course
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default memo(Courses);
