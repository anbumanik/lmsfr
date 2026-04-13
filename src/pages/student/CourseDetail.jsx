import { useEffect, useState, useCallback, memo, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { Star, MessageCircle, FileText, Layout, X } from "lucide-react";
import ResourceSidebar from "../../components/student/ResourceSidebar";
import VideoPlayer from "../../components/student/VideoPlayer";

function CourseDetail() {
  const { id } = useParams();

  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolled, setEnrolled] = useState(false);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [videoIndex, setVideoIndex] = useState(0);
  const [completedVideos, setCompletedVideos] = useState([]);
  const [courseCompleted, setCourseCompleted] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState({});
  const [assignments, setAssignments] = useState([]);
  const [assignmentTexts, setAssignmentTexts] = useState({});
  const [showDiscussion, setShowDiscussion] = useState({}); // ✅ TRACK WHICH VIDEO HAS DISCUSSION OPEN
  const [localCommentText, setLocalCommentText] = useState(""); // ✅ LOCAL INPUT STATE

  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [showXPToast, setShowXPToast] = useState(""); // ✅ GAMIFICATION TOAST
  const [showSidebar, setShowSidebar] = useState(false); // ✅ MOBILE SIDEBAR TOGGLE
  const navigate = useNavigate();
  const assignmentsRef = useRef(null);

  const scrollToAssignments = (assignmentId) => {
    assignmentsRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const submitRating = useCallback(async () => {
    if (!userRating) return alert("Please select a star rating first.");

    try {
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");
      if (!token || !userId) return alert("Please log in to rate courses.");

      await axios.post(
        `http://localhost:5000/api/course/${id}/rating`,
        { rating: userRating, review: reviewText, userId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Re-fetch course to get updated average
      const res = await axios.get(`http://localhost:5000/api/course/${id}`);
      setCourse(res.data);
      alert("Review submitted successfully! ⭐");
    } catch (error) {
      console.log("Error submitting rating:", error);
      alert("Failed to submit rating.");
    }
  }, [id, userRating, reviewText]);

  const fetchComments = useCallback(async (vIndex = 0) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/comments/${id}?videoIndex=${vIndex}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setComments(res.data);
    } catch (err) {
      console.log("Comments fetch error:", err);
    }
  }, [id]);

  const fetchProgress = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get(`http://localhost:5000/api/enroll/status/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.enrolled) {
        setEnrolled(true);
        setCompletedVideos(res.data.completedVideos || []);
        setCourseCompleted(res.data.isCompleted || false);

        // Pre-fill quiz feedback if already answered correctly in backend
        if (res.data.quizScores) {
          const newFeedback = {};
          res.data.quizScores.forEach(q => {
            if (q.isCorrect) newFeedback[q.videoId] = { type: "success", text: "Correct answer! ✅" };
            else newFeedback[q.videoId] = { type: "error", text: "Incorrect answer. ❌" };
          });
          setQuizFeedback(newFeedback);
        }
      }
    } catch (err) {
      console.log("Progress fetch error:", err);
    }
  }, [id]);

  const markVideoCompleted = useCallback(async (videoId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      const res = await axios.post(`http://localhost:5000/api/enroll/progress/${id}`,
        { videoId, quizAnswers: quizAnswers[videoId] },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setCompletedVideos(prev => Array.from(new Set([...prev, videoId])));
      setCourseCompleted(res.data.isCompleted);

      if (res.data.quizFeedback && res.data.quizFeedback !== "No quiz attached") {
        setQuizFeedback(prev => ({
          ...prev,
          [videoId]: {
            type: res.data.isCorrect ? "success" : "error",
            text: res.data.quizFeedback
          }
        }));
      }

      // Re-fetch progress to get updated score
      fetchProgress();

      // ✅ AWARD XP FOR COMPLETION
      try {
        const xpRes = await axios.post("http://localhost:5000/api/gamification/award-xp",
          { xpAmount: 50 },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (xpRes.data) {
          setShowXPToast(`🎉 +50 XP Earned!`);
          setTimeout(() => setShowXPToast(""), 3000);

          if (xpRes.data.hasLeveledUp) {
            setTimeout(() => {
              setShowXPToast(`🆙 Level Up! You are now Level ${xpRes.data.level}`);
              setTimeout(() => setShowXPToast(""), 4000);
            }, 3500);
          }
        }
      } catch (xpErr) {
        console.error("Failed to award XP:", xpErr);
      }

    } catch (err) {
      console.log("Failed to mark video completed:", err);
    }
  }, [id, quizAnswers, fetchProgress]);

  const fetchAssignments = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      const res = await axios.get(`http://localhost:5000/api/enroll/assignments/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAssignments(res.data);

      // Pre-fill texts if pending/verified
      const texts = {};
      res.data.forEach(a => {
        texts[a.assignmentId] = a.submissionText;
      });
      setAssignmentTexts(texts);
    } catch (err) {
      console.log("Failed to fetch assignments", err);
    }
  }, [id]);

  const submitAssignment = useCallback(async (assignmentId, title) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert("Please log in.");
      const text = assignmentTexts[assignmentId];
      if (!text || !text.trim()) return alert("Please enter your submission.");

      await axios.post(
        `http://localhost:5000/api/enroll/assignment/${id}/${assignmentId}`,
        { submissionText: text, title },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Assignment Submitted!");
      fetchAssignments();
    } catch (err) {
      console.error(err);
      alert("❌ Failed to submit assignment");
    }
  }, [id, assignmentTexts, fetchAssignments]);

  const handlePostLocalComment = useCallback(async (vIdx) => {
    if (!localCommentText.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/comments/${id}`,
        { videoIndex: vIdx, text: localCommentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLocalCommentText("");
      fetchComments(vIdx);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post comment");
    }
  }, [id, localCommentText, fetchComments]);

  const toggleDiscussion = (idx) => {
    setShowDiscussion(prev => ({ ...prev, [idx]: !prev[idx] }));
    if (!showDiscussion[idx]) fetchComments(idx);
  };

  const checkEnrollment = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `http://localhost:5000/api/enroll/check/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );
      if (res.data.enrolled) {
        setEnrolled(true);
      }
    } catch (err) {
      console.log("Check Error:", err);
    }
  }, [id]);

  const handleEnroll = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return window.location.assign('/login');
    // If course has a price, redirect to payment page
    if (course?.price && Number(course.price) > 0) {
      return navigate(`/pay/${id}`);
    }

    try {
      await axios.post(
        `http://localhost:5000/api/enroll/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("🎓 Enrolled Successfully!");
      setEnrolled(true);
      navigate('/my-courses');
    } catch (error) {
      alert(error.response?.data?.message || "Enrollment Failed ❌");
    }
  }, [id, course, navigate]);

  /* =====================================================
     ✅ UTILS
  ===================================================== */


  const isVideoCompleted = useCallback((videoId) => {
    return completedVideos.includes(videoId);
  }, [completedVideos]);

  /* =====================================================
     ✅ EFFECTS
  ===================================================== */
  useEffect(() => {
    const controller = new AbortController();
    const fetchCourse = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/course/${id}`,
          { signal: controller.signal }
        );
        setCourse(res.data);
        setLoading(false);
        checkEnrollment();
        fetchProgress();
        fetchComments(0);
        fetchAssignments();
      } catch (error) {
        if (axios.isCancel(error)) return;
        console.log(error);
        setLoading(false);
      }
    };
    fetchCourse();
    return () => controller.abort();
  }, [id, checkEnrollment, fetchComments, fetchProgress, fetchAssignments]);

  useEffect(() => {
    fetchComments(videoIndex);
  }, [videoIndex, fetchComments]);

  useEffect(() => {
    if (course) {
      let currentContext = `Viewing course: ${course.title}. Description: ${course.description}.`;
      if (course.videos && course.videos[videoIndex]) {
        currentContext += ` | Actively watching video: ${course.videos[videoIndex].title}.`;
      }
      window.dispatchEvent(new CustomEvent('update-ai-context', { detail: currentContext }));
    } else {
      window.dispatchEvent(new CustomEvent('update-ai-context', { detail: "" }));
    }

    return () => window.dispatchEvent(new CustomEvent('update-ai-context', { detail: "" }));
  }, [course, videoIndex]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 transition-colors duration-300">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-8 w-8">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-8 w-8 bg-brand-500"></span>
        </span>
        <p className="font-semibold text-gray-500 animate-pulse">Loading Course Data...</p>
      </div>
    </div>
  );

  if (!course) return (
    <div className="min-h-screen flex items-center justify-center bg-[#fafafa] dark:bg-gray-900 transition-colors duration-300">
      <div className="text-center bg-white dark:bg-gray-800 p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700">
        <span className="text-6xl mb-4 block">🔍</span>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Course Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">The course you're looking for doesn't exist or was removed.</p>
        <button onClick={() => navigate('/courses')} className="bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-700 transition">
          Browse Courses
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-gray-900 pb-24 font-sans text-gray-800 dark:text-gray-100 transition-colors duration-300">
      {showXPToast && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: -50 }}
          animate={{ opacity: 1, scale: 1, y: 20 }}
          exit={{ opacity: 0, scale: 0.8, y: -50 }}
          className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 bg-gradient-to-r from-yellow-400 to-amber-500 text-amber-900 font-bold px-8 py-4 rounded-full shadow-[0_10px_40px_rgba(251,191,36,0.5)] border-2 border-yellow-200 flex items-center justify-center text-lg pointer-events-none"
        >
          {showXPToast}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 relative overflow-hidden transition-colors duration-300"
      >
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-soft-light pointer-events-none"></div>
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/10 blur-[80px] rounded-full pointer-events-none"></div>

        <div className="container mx-auto px-6 py-16 md:py-24 relative z-10 flex flex-col md:flex-row gap-12 items-center">
          <div className="w-full md:w-3/5">
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight leading-tight mb-4 transition-colors">
              {course.title}
            </h1>

            <div className="flex items-center gap-2 mb-6">
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-6 h-6 ${star <= Math.round(course.averageRating || 0) ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}`}
                  />
                ))}
              </div>
              <span className="text-lg font-bold text-gray-800 dark:text-gray-200">
                {course.averageRating ? course.averageRating.toFixed(1) : "0.0"}
              </span>
              <span className="text-gray-500 dark:text-gray-400 text-sm">
                ({course.numOfReviews || 0} reviews)
              </span>
            </div>

            <p className="text-gray-600 dark:text-gray-300 text-lg leading-relaxed max-w-2xl mb-8 transition-colors">
              {course.description}
            </p>
            <div className="flex items-center gap-6">
              <span className="bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-bold px-4 py-2 rounded-xl text-lg border border-green-100 dark:border-green-800/50 transition-colors">
                ₹ {course.price}
              </span>

              {enrolled ? (
                <>
                  <span className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 px-6 py-3 rounded-xl font-semibold border border-brand-100 dark:border-brand-800/50 transition-colors">
                    <span className="text-xl">✅</span> Enrolled
                  </span>
                  {courseCompleted && (
                    <button
                      onClick={() => navigate(`/certificate/${course._id}`)}
                      className="bg-yellow-500 hover:bg-yellow-400 text-white font-bold py-3 px-6 rounded-xl shadow-md border-b-4 border-yellow-600 hover:border-yellow-500 transition-all flex items-center gap-2"
                    >
                      🏆 View Certificate
                    </button>
                  )}
                </>
              ) : (
                <button
                  onClick={handleEnroll}
                  className="bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white px-8 py-3 rounded-xl font-semibold shadow-md shadow-brand-500/20 hover:shadow-lg hover:shadow-brand-500/30 hover:-translate-y-0.5 transition-all duration-200"
                >
                  🚀 Enroll Now
                </button>
              )}
            </div>
          </div>

          {course.image && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: -2 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="w-full md:w-2/5 flex justify-center md:justify-end"
            >
              <img
                src={course.image}
                alt={course.title}
                loading="lazy"
                className="w-full max-w-md aspect-video object-cover rounded-3xl shadow-2xl shadow-gray-900/10 dark:shadow-black/50 border-4 border-white dark:border-gray-700 transform hover:rotate-0 transition-all duration-500"
              />
            </motion.div>
          )}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="container mx-auto px-6 mt-16 flex flex-col lg:flex-row gap-12 relative"
      >
        {/* Main Content Area */}
        <div className="w-full lg:w-2/3">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 transition-colors">
              <span>📺</span> Course Content
            </h3>

            {enrolled && (
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col gap-4 mt-6 transition-colors duration-300">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white border-b dark:border-gray-700 pb-2 mb-2">Leave a Review</h3>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">Select Rating:</span>
                  <div className="flex">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-8 h-8 cursor-pointer transition-colors ${(hoverRating || userRating) >= star ? 'fill-amber-400 text-amber-400' : 'text-gray-300 hover:text-amber-200'
                          }`}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setUserRating(star)}
                      />
                    ))}
                  </div>
                </div>

                <textarea
                  placeholder="Share your experience about this course..."
                  className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all resize-none h-24"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                />

                <div className="flex justify-end">
                  <button
                    onClick={submitRating}
                    className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-xl font-bold text-sm transition-all"
                  >
                    Submit Review
                  </button>
                </div>
              </div>
            )}
          </div>

          {enrolled ? (
            course.videos && course.videos.length > 0 ? (
              <div className="space-y-6">
                {course.videos.map((v, idx) => (
                  <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex justify-between items-center mb-4">
                      <div className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-sm">
                          {idx + 1}
                        </span>
                        {v.title || `Lecture ${idx + 1}`}
                        {isVideoCompleted(v._id) && (
                          <span className="text-blue-500 text-xl ml-2 flex items-center gap-1" title="Completed">
                            <span className="bg-blue-100 rounded-full p-0.5">✔️</span>
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        {!isVideoCompleted(v._id) && (
                          <button
                            onClick={() => markVideoCompleted(v._id)}
                            className="text-sm font-semibold px-4 py-2 rounded-lg bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors"
                          >
                            Mark Done
                          </button>
                        )}
                        <button
                          onClick={() => toggleDiscussion(idx)}
                          className={`text-sm font-semibold px-4 py-2 rounded-lg transition-colors ${showDiscussion[idx] ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                        >
                          💬 {showDiscussion[idx] ? 'Hide' : 'Show'} Comments
                        </button>

                        <button
                          onClick={() => {
                            setVideoIndex(idx);
                            window.dispatchEvent(new CustomEvent('open-ai-chat'));
                          }}
                          className="text-sm font-semibold px-4 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 hover:bg-purple-100 dark:hover:bg-purple-900/50 transition-colors flex items-center gap-2"
                        >
                          ✨ Ask AI
                        </button>
                      </div>
                    </div>

                    {/* ✅ INLINE DISCUSSION SECTION */}
                    <AnimatePresence>
                      {showDiscussion[idx] && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-700">
                             <div className="flex items-center gap-2 mb-4">
                               <MessageCircle size={18} className="text-brand-500" />
                               <h5 className="font-bold text-gray-900 dark:text-white">Video Discussion</h5>
                             </div>
                             
                             <div className="space-y-4 mb-6 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                               {comments.length === 0 ? (
                                 <div className="bg-gray-50 dark:bg-gray-900/30 p-8 rounded-2xl text-center">
                                   <p className="text-gray-500 dark:text-gray-400 text-sm">No comments yet. Be the first to start the conversation! 🚀</p>
                                 </div>
                               ) : (
                                 comments.map((c) => (
                                   <div key={c._id} className="bg-gray-50 dark:bg-gray-900/30 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                                     <div className="flex items-center gap-2 mb-2">
                                       <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 flex items-center justify-center font-black text-xs">
                                         {(c.user?.name || 'U')[0].toUpperCase()}
                                       </div>
                                       <span className="font-bold text-gray-900 dark:text-white text-sm">{c.user?.name || 'Student'}</span>
                                       <span className="text-[10px] text-gray-400 ml-auto">{new Date(c.createdAt).toLocaleDateString()}</span>
                                     </div>
                                     <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{c.text}</p>
                                     
                                     {c.replies && c.replies.length > 0 && (
                                       <div className="mt-3 space-y-3 border-l-2 border-brand-200 dark:border-brand-500/30 pl-4">
                                         {c.replies.map((r, rIdx) => (
                                           <div key={rIdx} className="bg-white dark:bg-gray-800 p-3 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
                                             <div className="flex items-center gap-2 mb-1.5">
                                                {r.user?.profileImage ? (
                                                  <img src={`http://localhost:5000${r.user.profileImage}`} className="w-6 h-6 rounded-full object-cover" alt={r.user?.name} />
                                                ) : (
                                                  <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 flex items-center justify-center font-black text-[8px]">
                                                    {(r.user?.name || 'M')[0].toUpperCase()}
                                                  </div>
                                                )}
                                                <span className="text-[10px] font-bold text-gray-900 dark:text-white">{r.user?.name || 'Instructor'}</span>
                                                <span className="text-[9px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest ml-1 bg-brand-50 dark:bg-brand-900/30 px-2 py-0.5 rounded-full border border-brand-100 dark:border-brand-800/50">Reply</span>
                                             </div>
                                             <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-medium">{r.text}</p>
                                           </div>
                                         ))}
                                       </div>
                                     )}
                                   </div>
                                 ))
                               )}
                             </div>

                             <div className="flex gap-3">
                               <input 
                                 type="text"
                                 value={localCommentText}
                                 onChange={(e) => setLocalCommentText(e.target.value)}
                                 onKeyPress={(e) => e.key === 'Enter' && handlePostLocalComment(idx)}
                                 placeholder="Ask a question about this video..."
                                 className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-500/50"
                               />
                               <button 
                                 onClick={() => handlePostLocalComment(idx)}
                                 disabled={!localCommentText.trim()}
                                 className="bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-all"
                               >
                                 Post
                               </button>
                             </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div className="flex flex-col gap-6">
                      {/* Video Player Area */}
                      <div className="w-full">
                        <VideoPlayer 
                          url={v.url || v} 
                          title={v.title} 
                          onEnded={() => markVideoCompleted(v._id)} 
                        />
                      </div>

                      {/* Quizzes & Interactions Area */}
                      <div className="w-full">
                        {v.quizzes && v.quizzes.length > 0 ? (
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 transition-colors h-full">
                            <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                              <span>🧩</span> Quiz Check ({v.quizzes.length})
                            </h4>

                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                              {v.quizzes.map((q, qIdx) => (
                                <div key={qIdx} className="pb-4 last:border-0 last:pb-0 last:mb-0">
                                  <p className="text-gray-700 dark:text-gray-300 mb-2 font-semibold text-sm">{qIdx + 1}. {q.question}</p>
                                  <div className="grid grid-cols-1 gap-1.5">
                                    {q.options.map((opt, oIdx) => (
                                      <label 
                                        key={oIdx} 
                                        className={`flex items-center gap-3 p-2 border rounded-xl cursor-pointer transition text-xs ${
                                          quizFeedback[v._id] 
                                            ? opt === q.correctAnswer 
                                              ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900/40 dark:text-green-300' 
                                              : (quizAnswers[`${v._id}_${qIdx}`] === opt && opt !== q.correctAnswer)
                                                ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                                : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60'
                                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-brand-50 dark:hover:bg-brand-900/40 hover:border-brand-200 dark:hover:border-brand-500/50'
                                        }`}
                                      >
                                        <input
                                          type="radio"
                                          name={`quiz-${v._id}-${qIdx}`}
                                          value={opt}
                                          disabled={!!quizFeedback[v._id]}
                                          checked={quizAnswers[`${v._id}_${qIdx}`] === opt}
                                          onChange={() => setQuizAnswers(prev => {
                                            const videoAnswersArray = prev[v._id] ? [...prev[v._id]] : new Array(v.quizzes.length).fill(null);
                                            videoAnswersArray[qIdx] = opt;
                                            return { ...prev, [`${v._id}_${qIdx}`]: opt, [v._id]: videoAnswersArray };
                                          })}
                                          className="w-3 h-3 text-brand-600 focus:ring-brand-500"
                                        />
                                        <span className="font-medium">{opt}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                              <button
                                onClick={() => markVideoCompleted(v._id)}
                                disabled={!quizAnswers[v._id] || quizAnswers[v._id].length !== v.quizzes.length || quizAnswers[v._id].includes(null)}
                                className="bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-white px-4 py-2 rounded-xl font-semibold shadow-sm transition text-sm"
                              >
                                Submit All
                              </button>

                              {quizFeedback[v._id] && (
                                <span className={`text-xs font-bold ${quizFeedback[v._id].type === 'success' ? 'text-green-600' : 'text-red-500'}`}>
                                  {quizFeedback[v._id].text}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : v.quiz && v.quiz.question ? (
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 transition-colors h-full flex flex-col">
                            <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2 text-sm uppercase tracking-wider">
                              <span>🧩</span> Quiz Check
                            </h4>
                            <p className="text-gray-700 dark:text-gray-300 mb-4 text-sm font-semibold">{v.quiz.question}</p>

                            <div className="space-y-2 flex-1">
                                {v.quiz.options.map((opt, oIdx) => (
                                  <label 
                                    key={oIdx} 
                                    className={`flex items-center gap-3 p-2 border rounded-xl cursor-pointer transition text-sm ${
                                      quizFeedback[v._id]
                                        ? opt === v.quiz.correctAnswer
                                          ? 'bg-green-100 border-green-500 text-green-700 dark:bg-green-900/40 dark:text-green-300'
                                          : (quizAnswers[v._id]?.[0] === opt && opt !== v.quiz.correctAnswer)
                                            ? 'bg-red-100 border-red-500 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                                            : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 opacity-60'
                                        : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-brand-50 hover:border-brand-200'
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      name={`quiz-${v._id}`}
                                      value={opt}
                                      disabled={!!quizFeedback[v._id]}
                                      checked={quizAnswers[v._id]?.[0] === opt}
                                      onChange={() => setQuizAnswers(prev => ({ ...prev, [v._id]: [opt] }))}
                                      className="w-3 h-3 text-brand-600 focus:ring-brand-500"
                                    />
                                    <span className="font-medium">{opt}</span>
                                  </label>
                                ))}
                            </div>
                            <button
                                onClick={() => markVideoCompleted(v._id)}
                                disabled={!quizAnswers[v._id]}
                                className="mt-4 w-full bg-brand-600 hover:bg-brand-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-white px-4 py-2 rounded-xl font-semibold shadow-sm transition text-sm"
                              >
                                Check Answer
                            </button>
                          </div>
                        ) : (
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-8 border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center text-center h-full">
                             <div className="w-16 h-16 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center mb-4">
                               <FileText size={32} />
                             </div>
                             <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2 text-sm">No Quiz Attached</h4>
                             <p className="text-xs text-gray-500">You can mark this video as completed directly.</p>
                             {!isVideoCompleted(v._id) && (
                               <button
                                 onClick={() => markVideoCompleted(v._id)}
                                 className="mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-sm transition text-sm"
                               >
                                 Complete Video
                               </button>
                             )}
                          </div>
                        )}
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/50 text-amber-800 dark:text-amber-400 p-6 rounded-2xl flex items-start gap-4 transition-colors">
                <span className="text-2xl">🚧</span>
                <div>
                  <h4 className="font-bold text-lg mb-1">Content pending</h4>
                  <p className="text-amber-700 dark:text-amber-300/80">The instructor hasn't uploaded any videos for this course yet.</p>
                </div>
              </div>
            )
          ) : (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-12 rounded-3xl shadow-sm text-center transition-colors">
              <span className="text-6xl mb-6 block opacity-50">🔒</span>
              <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">Enroll to view content</h4>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8">Get full lifetime access to all course materials, videos, and discussions by enrolling today.</p>
              <button
                onClick={handleEnroll}
                className="bg-brand-600 text-white px-8 py-3 rounded-xl font-semibold shadow-md hover:bg-brand-700 transition"
              >
                Enroll Now
              </button>
            </div>
          )}

          {enrolled && course.assignments && course.assignments.length > 0 && (
            <div ref={assignmentsRef} className="mt-12 space-y-6 scroll-mt-24">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3 transition-colors">
                <span>📝</span> Course Assignments
              </h3>
              {course.assignments.map((assignment, idx) => {
                const submission = assignments.find(a => a.assignmentId === assignment._id);
                return (
                  <div key={idx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-6 rounded-3xl shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-bold text-xl text-gray-900 dark:text-white">{assignment.title}</h4>
                      {submission && (
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${submission.status === 'verified' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {submission.status}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 dark:text-gray-300 mb-6">{assignment.description}</p>

                    <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 mt-4">
                      <h5 className="font-semibold text-sm text-gray-700 dark:text-gray-300 mb-2">Your Submission</h5>
                      <textarea
                        className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl p-4 text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50 resize-y"
                        rows={4}
                        placeholder="Paste your link or assignment text here..."
                        value={assignmentTexts[assignment._id] || ""}
                        onChange={e => setAssignmentTexts(prev => ({ ...prev, [assignment._id]: e.target.value }))}
                        disabled={submission?.status === "verified"}
                      />

                      {submission?.feedback && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 rounded-r-xl">
                          <h6 className="font-bold text-xs text-blue-700 dark:text-blue-400 uppercase tracking-wide mb-1">Mentor Feedback</h6>
                          <p className="text-sm text-blue-900 dark:text-blue-200">{submission.feedback}</p>
                        </div>
                      )}

                      <div className="flex justify-end mt-4">
                        <button
                          onClick={() => submitAssignment(assignment._id, assignment.title)}
                          disabled={submission?.status === "verified"}
                          className="bg-brand-600 hover:bg-brand-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-xl font-bold shadow-sm transition"
                        >
                          {submission ? "Update Submission" : "Submit Work"}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        
        {/* ✅ Interactive Resource Sidebar */}
        {enrolled && (
          <div className="w-full lg:w-1/3 flex flex-col gap-8">
            {/* Backdrop for Mobile */}
            <div 
              className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-[55] lg:hidden transition-opacity duration-300 ${showSidebar ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}
              onClick={() => setShowSidebar(false)}
            />

            {/* Sidebar Container (Responsive) */}
            <div className={`
              fixed inset-y-0 right-0 z-[60] w-[90vw] md:w-[450px] bg-white dark:bg-gray-800 shadow-2xl transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]
              lg:relative lg:inset-auto lg:w-full lg:transform-none lg:block lg:h-[800px] lg:sticky lg:top-24 lg:shadow-none
              ${showSidebar ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
            `}>
               {/* Mobile Close Button */}
               <button 
                 onClick={() => setShowSidebar(false)}
                 className="lg:hidden absolute -left-12 top-6 bg-white dark:bg-gray-800 p-2 rounded-l-xl border border-r-0 border-gray-100 dark:border-gray-700 shadow-lg text-gray-500"
               >
                 <X size={24} />
               </button>

               <ResourceSidebar 
                  courseId={id} 
                  assignments={course.assignments} 
                  resources={course.resources}
                  scrollToAssignments={(aid) => {
                    scrollToAssignments(aid);
                    setShowSidebar(false);
                  }}
                  comments={comments}
                  fetchComments={fetchComments}
                  videoIndex={videoIndex}
               />
            </div>
          </div>
        )}
      </motion.div>

      {/* ✅ Mobile Sidebar Toggle Button */}
      {enrolled && (
        <button
          onClick={() => setShowSidebar(true)}
          className="lg:hidden fixed bottom-6 right-6 z-50 bg-brand-600 text-white p-4 rounded-full shadow-2xl hover:bg-brand-500 hover:scale-110 active:scale-95 transition-all"
        >
          <Layout size={24} />
        </button>
      )}
    </div>
  );
}

export default memo(CourseDetail);