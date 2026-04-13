import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Star, HeartCrack } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Wishlist() {
    const [wishlist, setWishlist] = useState([]);
    const token = localStorage.getItem("token");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                const res = await axios.get("http://localhost:5000/api/wishlist", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setWishlist(res.data);
            } catch (error) {
                console.error("Failed to fetch wishlist", error);
            }
        };
        if (token) fetchWishlist();
    }, [token]);

    const removeFromWishlist = async (courseId, e) => {
        e.stopPropagation();
        try {
            await axios.post(`http://localhost:5000/api/wishlist/toggle/${courseId}`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            // Remove from local state
            setWishlist(wishlist.filter(course => course._id !== courseId));
        } catch (error) {
            console.error("Wishlist error", error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12 font-sans font-medium text-gray-800">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-10">
                    <h2 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600 tracking-tight">
                        💖 My Wishlist
                    </h2>
                    <span className="text-sm font-semibold text-gray-400 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
                        {wishlist.length} Saved {wishlist.length !== 1 ? "Courses" : "Course"}
                    </span>
                </div>

                <div className="flex flex-col gap-6">
                    {wishlist.length === 0 ? (
                        <div className="text-center py-20 bg-white border border-gray-100 rounded-3xl shadow-sm">
                            <div className="flex justify-center mb-4"><HeartCrack className="w-16 h-16 text-gray-300" /></div>
                            <h3 className="text-xl font-bold text-gray-900">Your wishlist is empty</h3>
                            <p className="text-gray-500 mt-2">Explore courses and tap the heart icon to save them for later.</p>
                            <button
                                onClick={() => navigate('/courses')}
                                className="mt-6 bg-brand-600 hover:bg-brand-700 text-white px-6 py-2.5 rounded-xl font-bold transition-colors shadow-md"
                            >
                                Explore Courses
                            </button>
                        </div>
                    ) : (
                        wishlist.map((course, index) => (
                            <motion.div
                                key={course._id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: index * 0.1 }}
                                className="flex flex-col md:flex-row bg-white border border-gray-100 shadow-sm rounded-3xl overflow-hidden cursor-pointer hover:shadow-xl transition-all"
                                onClick={() => navigate(`/course/${course._id}`)}
                            >
                                <div className="w-full md:w-1/3 h-48 md:h-auto bg-gray-100 relative group overflow-hidden">
                                    {course.image ? (
                                        <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                                    )}
                                    <button
                                        onClick={(e) => removeFromWishlist(course._id, e)}
                                        className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/90 shadow hover:bg-red-50 text-red-500 transition-colors"
                                    >
                                        <HeartCrack className="w-5 h-5" />
                                    </button>
                                </div>

                                <div className="w-full md:w-2/3 p-6 flex flex-col justify-center">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <span className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1 block">
                                                {course.category || "General"}
                                            </span>
                                            <h3 className="text-xl font-bold text-gray-900 line-clamp-1">{course.title}</h3>
                                        </div>
                                        <span className="bg-green-50 text-green-700 font-bold px-3 py-1 rounded-lg text-sm border border-green-100 flex-shrink-0 ml-4">
                                            ₹{course.price}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1 mb-3">
                                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                                        <span className="font-semibold text-gray-700 text-sm">
                                            {course.averageRating ? course.averageRating.toFixed(1) : "0.0"}
                                        </span>
                                        <span className="text-gray-400 text-xs ml-1">({course.numOfReviews || 0} reviews)</span>
                                    </div>

                                    <p className="text-gray-600 text-sm line-clamp-2 mb-4">{course.description}</p>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); navigate(`/course/${course._id}`); }}
                                        className="mt-auto self-start text-brand-600 font-bold hover:text-brand-700 flex items-center gap-1 text-sm bg-brand-50 px-4 py-2 rounded-lg"
                                    >
                                        View Course <span className="text-lg leading-none">→</span>
                                    </button>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
