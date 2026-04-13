import { useState, useEffect } from "react";
import { BookOpen, FileText, Edit3, Save, Trash2, MessageSquare, Send, Bot, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import axios from "axios";

function ResourceSidebar({ courseId, assignments = [], scrollToAssignments, comments = [], fetchComments, videoIndex, resources = [], onClose }) {
  const [activeTab, setActiveTab] = useState("discussion");
  const [note, setNote] = useState("");
  const [isSaved, setIsSaved] = useState(false);
  const [commentText, setCommentText] = useState("");

  // Load notes from localStorage
  useEffect(() => {
    const savedNote = localStorage.getItem(`course_note_${courseId}`);
    if (savedNote) setNote(savedNote);
  }, [courseId]);

  const saveNote = () => {
    localStorage.setItem(`course_note_${courseId}`, note);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const clearNote = () => {
    if (window.confirm("Delete your notes for this course?")) {
      setNote("");
      localStorage.removeItem(`course_note_${courseId}`);
    }
  };

  const handlePostComment = async () => {
    if (!commentText.trim()) return;
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/comments/${courseId}`,
        { videoIndex, text: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCommentText("");
      fetchComments(videoIndex);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to post comment");
    }
  };

  const tabs = [
    { id: "discussion", label: "Discussion", icon: <MessageSquare size={20} />, color: "bg-purple-500" },
    { id: "notes", label: "Notes", icon: <Edit3 size={20} />, color: "bg-blue-500" },
    { id: "resources", label: "Resources", icon: <BookOpen size={20} />, color: "bg-orange-500" },
    { id: "assignments", label: "Tasks", icon: <FileText size={20} />, color: "bg-emerald-500" },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-[2.5rem] shadow-xl overflow-hidden flex h-full transition-all duration-300">
      {/* 🚀 Vertical Icon Rail (Always Visible) */}
      <div className="w-20 bg-gray-50 dark:bg-gray-900/50 border-r border-gray-100 dark:border-gray-700 flex flex-col items-center py-6 gap-4 transition-colors relative">
        {/* Close / Minimize Button at top (Mobile Only) */}
        {onClose && (
          <button 
            onClick={onClose}
            className="lg:hidden mb-4 p-3 rounded-2xl bg-gray-200 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all group"
            title="Minimize Dashboard"
          >
            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
          </button>
        )}

        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`relative group p-3.5 rounded-2xl transition-all duration-300 ${
              activeTab === tab.id
                ? `${tab.color} text-white shadow-lg ring-4 ring-white dark:ring-gray-800`
                : "text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-600 dark:hover:text-gray-200"
            }`}
          >
            {tab.icon}
            {/* Tooltip */}
            <span className="absolute left-full ml-4 px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              {tab.label}
            </span>
            {activeTab === tab.id && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute -left-1.5 top-1/4 bottom-1/4 w-1 bg-current rounded-r-full"
              />
            )}
          </button>
        ))}
      </div>

      {/* 🟢 Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="p-6 pb-2">
           <h3 className="text-xl font-extrabold text-gray-900 dark:text-white transition-colors">
             {tabs.find(t => t.id === activeTab)?.label}
           </h3>
           <p className="text-xs text-gray-500 font-medium">Interactive Learning Assistant</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pt-4 custom-scrollbar">
          <AnimatePresence mode="wait">
            {activeTab === "discussion" && (
              <motion.div
                key="discussion"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full"
              >
                <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1 custom-scrollbar">
                  {comments.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                      <span className="text-3xl block mb-2 opacity-50">💭</span>
                      <p className="text-sm">Be the first to ask a question!</p>
                    </div>
                  ) : (
                    comments.map((c) => (
                      <div key={c._id} className="bg-gray-50/50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 p-4 rounded-2xl shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          {c.user?.profileImage ? (
                            <img src={`http://localhost:5000${c.user.profileImage}`} className="w-8 h-8 rounded-full object-cover" alt={c.user?.name} />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 flex items-center justify-center font-black text-xs">
                              {(c.user?.name || 'U')[0].toUpperCase()}
                            </div>
                          )}
                          <span className="font-bold text-gray-900 dark:text-white text-sm">{c.user?.name || 'Student'}</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-3 leading-relaxed">{c.text}</p>

                        {c.replies && c.replies.length > 0 && (
                          <div className="mt-3 space-y-3 border-l-2 border-brand-200 dark:border-brand-500/30 pl-4">
                            {c.replies.map((r, rIdx) => (
                              <div key={rIdx} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 p-3 rounded-xl shadow-sm">
                                <div className="flex items-center gap-2 mb-1.5">
                                  {r.user?.profileImage ? (
                                    <img src={`http://localhost:5000${r.user.profileImage}`} className="w-6 h-6 rounded-full object-cover" alt={r.user?.name} />
                                  ) : (
                                    <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/40 text-brand-700 dark:text-brand-300 flex items-center justify-center font-black text-[8px]">
                                      {(r.user?.name || 'M')[0].toUpperCase()}
                                    </div>
                                  )}
                                  <span className="text-[10px] font-bold text-gray-900 dark:text-white">{r.user?.name || 'Instructor'}</span>
                                  <span className="text-[8px] font-black text-brand-600 dark:text-brand-400 uppercase tracking-widest ml-1 bg-brand-50 dark:bg-brand-900/30 px-1.5 py-0.5 rounded-full">Reply</span>
                                </div>
                                <div className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed font-medium">{r.text}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
                
                <div className="mt-auto relative">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handlePostComment()}
                    placeholder="Ask a question..."
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 pr-12 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-500/50"
                  />
                  <button 
                    onClick={handlePostComment}
                    disabled={!commentText.trim()}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/30 rounded-xl transition-all disabled:opacity-50"
                  >
                    <Send size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === "notes" && (
              <motion.div
                key="notes"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full"
              >
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Drafting Area</span>
                  <div className="flex gap-2">
                    <button onClick={clearNote} className="p-2 text-gray-400 hover:text-red-500"><Trash2 size={16} /></button>
                    <button 
                      onClick={saveNote}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        isSaved ? "bg-green-100 text-green-700" : "bg-blue-600 text-white shadow-lg shadow-blue-500/20 hover:scale-105"
                      }`}
                    >
                      {isSaved ? "Saved!" : "Save Notes"}
                    </button>
                  </div>
                </div>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Capture key concepts here..."
                  className="w-full flex-1 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-4 text-sm text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500/50 min-h-[350px] resize-none"
                />
              </motion.div>
            )}
              {activeTab === "resources" && (
              <motion.div
                key="resources"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                {resources && resources.length > 0 ? (
                  resources.map((res, idx) => (
                    <a 
                      key={idx}
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-4 bg-gray-50 dark:bg-gray-900/30 border border-gray-100 dark:border-gray-700 rounded-3xl flex items-center gap-4 group hover:border-orange-500/50 hover:bg-orange-50/10 transition-all cursor-pointer no-underline block"
                    >
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black ${
                        res.fileType === 'pdf' ? 'bg-red-100 dark:bg-red-900/40 text-red-600' :
                        res.fileType === 'zip' ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-600' :
                        'bg-orange-100 dark:bg-orange-900/40 text-orange-600'
                      }`}>
                        {res.fileType?.toUpperCase() || "FILE"}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-gray-800 dark:text-gray-200 group-hover:text-orange-600 transition-colors">{res.title}</p>
                        <p className="text-[10px] text-gray-500 uppercase tracking-tighter">Click to download/view</p>
                      </div>
                    </a>
                  ))
                ) : (
                  <div className="text-center py-20 opacity-40">
                    <BookOpen size={48} className="mx-auto mb-4" />
                    <p className="text-sm font-bold">No resources for this course</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "assignments" && (
              <motion.div
                key="assignments"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-3"
              >
                {assignments.length > 0 ? (
                  assignments.map((a, i) => (
                    <div 
                      key={i}
                      onClick={() => scrollToAssignments(a._id)}
                      className="p-5 bg-white dark:bg-gray-800 border-2 border-dashed border-gray-200 dark:border-gray-700 rounded-3xl hover:border-emerald-500 hover:bg-emerald-50/10 dark:hover:bg-emerald-900/10 transition-all cursor-pointer group"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <p className="text-sm font-extrabold text-gray-800 dark:text-gray-200 group-hover:text-emerald-600 transition-colors">{a.title}</p>
                        <span className="text-[10px] bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-md font-bold uppercase">Task {i+1}</span>
                      </div>
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{a.description}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-20 opacity-40">
                    <FileText size={48} className="mx-auto mb-4" />
                    <p className="text-sm font-bold">No tasks assigned yet</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default ResourceSidebar;
