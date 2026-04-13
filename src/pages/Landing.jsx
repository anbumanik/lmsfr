import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";
import { Star } from "lucide-react";
import FAQ, { FAQSection } from "../components/FAQ";
import OptimizedImage from "../components/OptimizedImage";

const TECH_STACK = ['React 19', 'Tailwind CSS', 'Node.js', 'Express', 'MongoDB', 'Vite'];

export default function Landing() {
  const [reviews, setReviews] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [adSetting, setAdSetting] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const resReviews = await axios.get("http://localhost:5000/api/course/all-reviews");
        setReviews(resReviews.data);
      } catch (error) {
        console.error("Failed to fetch reviews", error);
      }

      try {
        const resMentors = await axios.get("http://localhost:5000/api/public/mentors");
        setMentors(resMentors.data);
      } catch (error) {
        console.error("Failed to fetch mentors", error);
      }

      try {
        const adRes = await axios.get("http://localhost:5000/api/settings/landing_ad");
        if (adRes.data && adRes.data.value && adRes.data.value.isActive) {
          setAdSetting(adRes.data.value);
        }
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error("Failed to fetch landing ad", error);
        }
      }
    };
    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-[#0a0a0a] text-gray-900 dark:text-gray-100 flex flex-col font-sans transition-colors duration-300">

      {/* Dynamic Ad Banner */}
      {adSetting && adSetting.adUrl && (
        <div className="w-full bg-black flex justify-center items-center overflow-hidden border-b border-gray-200 dark:border-gray-800">
          {adSetting.adType === 'video' ? (
            <video src={adSetting.adUrl} autoPlay loop muted playsInline className="w-full max-h-[400px] object-cover" />
          ) : (
            <OptimizedImage 
              src={adSetting.adUrl} 
              alt="Ad Banner" 
              containerClassName="w-full max-h-[400px] object-cover" 
            />
          )}
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-gray-900 transition-colors duration-300">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] dark:opacity-10 mix-blend-soft-light pointer-events-none"></div>
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none"></div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="container mx-auto px-6 py-24 md:py-32 relative z-10 flex flex-col items-center text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-50/80 dark:bg-brand-900/30 border border-brand-200 dark:border-brand-800 text-brand-700 dark:text-brand-300 text-sm font-semibold mb-8 shadow-sm transition-colors">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500"></span>
            </span>
            Next-Gen Learning Platform
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold text-gray-900 dark:text-white leading-tight tracking-tight max-w-4xl transition-colors">
            Master Any Skill with <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-purple-600 dark:from-brand-400 dark:to-purple-400 leading-tight">
              MERN Stack LMS
            </span>
          </h1>

          <p className="mt-8 text-gray-600 dark:text-gray-400 text-lg md:text-xl max-w-2xl leading-relaxed transition-colors">
            Launch a modern, responsive Learning Management System.
            Experience seamless role-based access, secure authentication, and a flexible course dashboard.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link
              to="/login"
              className="inline-flex items-center justify-center px-8 py-4 bg-brand-600 text-white rounded-full font-semibold shadow-xl shadow-brand-500/20 hover:bg-brand-500 hover:-translate-y-0.5 transition-all duration-300"
            >
              Start Learning
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-gray-50 dark:bg-[#0a0a0a] transition-colors duration-300">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight transition-colors">Everything you need</h2>
            <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg transition-colors">A complete toolkit for students and instructors.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Feature 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="group p-8 bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-brand-900/20 hover:border-brand-500 dark:hover:border-brand-700 transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-14 h-14 bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-brand-600 dark:group-hover:bg-brand-500 group-hover:text-white transition-all duration-300">
                🔐
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 transition-colors">Secure Auth</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Implementation of JWT tokens ensuring protected routes and secure sessions.
              </p>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="group p-8 bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-purple-900/20 hover:border-purple-500 dark:hover:border-purple-700 transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-14 h-14 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-purple-600 dark:group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
                💳
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 transition-colors">Payment Flow</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Structured checkout process simulating enterprise-grade payment gateways.
              </p>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="group p-8 bg-white dark:bg-[#111] border border-gray-200 dark:border-gray-800 rounded-[2rem] shadow-sm hover:shadow-2xl hover:shadow-amber-900/20 hover:border-amber-500 dark:hover:border-amber-700 transition-all duration-300 hover:-translate-y-2"
            >
              <div className="w-14 h-14 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center text-2xl mb-6 group-hover:scale-110 group-hover:bg-amber-600 dark:group-hover:bg-amber-500 group-hover:text-white transition-all duration-300">
                📊
              </div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3 transition-colors">Interactive Dashboards</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed transition-colors">
                Track progress, manage courses, and engage through the comments system.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ⭐ Mentor Profiles Section ⭐ */}
      {mentors.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#0a0a0a] border-y border-gray-200 dark:border-gray-900 overflow-hidden relative transition-colors duration-300">
          <div className="container mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white tracking-tight transition-colors">Our Expert Mentors</h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg transition-colors">Learn directly from the best developers in the industry.</p>
            </motion.div>

            <div className="flex flex-wrap justify-center gap-12 px-4">
              {mentors.map((mentor, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="flex flex-col items-center group cursor-default"
                >
                  <div className="w-40 h-40 rounded-full overflow-hidden mb-6 border-4 border-gray-100 dark:border-[#1a1a1a] shadow-xl group-hover:border-brand-500 transition-colors duration-300 flex items-center justify-center bg-gradient-to-br from-brand-600 to-purple-600 text-white text-4xl font-bold relative">
                    {mentor.profileImage ? (
                      <OptimizedImage 
                        src={mentor.profileImage} 
                        alt={mentor.name} 
                        className="group-hover:scale-110 transition-transform duration-500" 
                        containerClassName="w-full h-full"
                      />
                    ) : (
                      <span className="group-hover:scale-110 transition-transform duration-500">{(mentor.name || "M")[0].toUpperCase()}</span>
                    )}
                    <div className="absolute inset-0 rounded-full ring-1 ring-inset ring-white/10 pointer-events-none"></div>
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 transition-colors">{mentor.name}</h3>
                  <p className="text-brand-700 dark:text-brand-300 text-sm bg-brand-50 dark:bg-brand-900/30 px-5 py-2 rounded-full font-semibold shadow-sm border border-brand-200 dark:border-brand-800 text-center line-clamp-2 max-w-[200px] transition-colors">
                    {mentor.skill || "Senior Developer"}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Tech Stack Marquee (Powered by) - Moved right above Wall of Love */}
      <section className="py-16 bg-gray-100 dark:bg-[#0f0f0f] border-t border-b border-gray-200 dark:border-gray-900 transition-colors duration-300">
        <div className="container mx-auto px-6 text-center">
          <p className="text-sm font-bold text-gray-500 dark:text-gray-600 uppercase tracking-widest mb-8 transition-colors">Powered by Modern Technology</p>
          <div className="flex flex-wrap justify-center gap-4 max-w-3xl mx-auto">
            {TECH_STACK.map((tech) => (
              <span key={tech} className="px-5 py-2.5 bg-white dark:bg-[#1a1a1a] border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 font-bold rounded-full shadow-sm text-sm hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-brand-600 dark:hover:text-white transition-colors duration-300 cursor-default">
                {tech}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ⭐ Student Reviews Section (Wall of Love) ⭐ - Moved directly above Footer */}
      {reviews.length > 0 && (
        <section className="py-24 bg-white dark:bg-[#0a0a0a] border-b border-gray-200 dark:border-gray-900 overflow-hidden relative transition-colors duration-300">
          <div className="container mx-auto px-6 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-2xl mx-auto mb-16"
            >
              <div className="inline-flex items-center gap-2 text-brand-600 dark:text-brand-400 font-bold mb-4 transition-colors">
                🔥 <span className="uppercase tracking-widest text-sm">Trending Now</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 dark:text-white tracking-tight transition-colors">Wall of Love</h2>
              <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg transition-colors">Hear what our students are achieving right now.</p>
            </motion.div>

            <div className="flex overflow-x-auto gap-6 pb-8 snap-x snap-mandatory disabled-scrollbar px-4" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              <style>{`.disabled-scrollbar::-webkit-scrollbar { display: none; }`}</style>

              {reviews.map((rev, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  className="min-w-[320px] max-w-[350px] snap-center bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-800 rounded-3xl p-8 shadow-md hover:shadow-xl hover:border-brand-500/50 transition-all duration-300 flex flex-col justify-between group backdrop-blur-sm"
                >
                  <div>
                    <div className="flex items-start justify-between mb-4">
                      {/* Avatar & Name */}
                      <div className="flex items-center gap-3">
                        {rev.user?.profileImage ? (
                          <OptimizedImage 
                            src={rev.user.profileImage} 
                            alt={rev.user.name} 
                            className="transition-colors" 
                            containerClassName="w-12 h-12 rounded-full border-2 border-white dark:border-gray-700 shadow-sm"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-600 to-brand-700 text-white flex items-center justify-center font-bold text-lg shadow-sm border-2 border-white dark:border-gray-700 transition-colors">
                            {(rev.user?.name || "S")[0].toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white leading-tight transition-colors">{rev.user?.name || "Student"}</h4>
                          <span className="text-xs font-bold text-brand-700 dark:text-brand-300 bg-brand-100 dark:bg-brand-900/40 px-3 py-1 rounded-full mt-2 inline-block border border-brand-200 dark:border-brand-800/50 line-clamp-1 max-w-[150px] transition-colors">
                            {rev.courseTitle}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Stars */}
                    <div className="flex gap-1 mb-4">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`w-4 h-4 ${star <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300 dark:text-gray-700'}`} />
                      ))}
                    </div>

                    <p className="text-gray-700 dark:text-gray-300 font-medium leading-relaxed italic line-clamp-4 transition-colors">
                      "{rev.review}"
                    </p>
                  </div>

                  <div className="mt-6 text-5xl opacity-10 group-hover:opacity-20 text-brand-500 dark:text-brand-400 transition-opacity absolute bottom-4 right-6 pointer-events-none font-serif">
                    "
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          {/* Subtle Fade Edges for scrolling */}
          <div className="absolute top-1/2 left-0 w-32 h-full bg-gradient-to-r from-white dark:from-[#0a0a0a] to-transparent -translate-y-1/2 pointer-events-none z-20 transition-colors"></div>
          <div className="absolute top-1/2 right-0 w-32 h-full bg-gradient-to-l from-white dark:from-[#0a0a0a] to-transparent -translate-y-1/2 pointer-events-none z-20 transition-colors"></div>
        </section>
      )}

      {/* ⭐ FAQ Section ⭐ */}
      <FAQSection />

      {/* Footer is below this component in App.jsx */}
      <div className="bg-gray-50 dark:bg-[#0a0a0a] h-1 w-full border-t border-gray-200 dark:border-gray-900 transition-colors duration-300"></div>
    </main>
  );
}
