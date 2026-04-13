import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import toast from "react-hot-toast";

function MentorDashboard() {
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [feedbackInput, setFeedbackInput] = useState({});

    useEffect(() => {
        fetchAssignments();
    }, []);

    const fetchAssignments = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("http://localhost:5000/api/mentor/assignments", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setAssignments(res.data);
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    const handleVerify = async (id, status) => {
        try {
            const token = localStorage.getItem("token");
            const feedback = feedbackInput[id] || "";
            await axios.put(`http://localhost:5000/api/mentor/assignments/${id}/verify`,
                { status, feedback },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(`Assignment marked as ${status}!`);
            fetchAssignments();
        } catch (error) {
            toast.error("Failed to update assignment status.");
        }
    };

    if (loading) return <div className="p-10 text-center">Loading assignments...</div>;

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-8 transition-colors duration-300">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">👨‍🏫 Mentor Dashboard</h1>

                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <h2 className="text-xl font-bold flex items-center gap-2 text-gray-800 dark:text-gray-200">
                            <span className="text-2xl">📝</span> Student Assignments
                        </h2>
                    </div>

                    <div className="p-6 space-y-6">
                        {assignments.length === 0 ? (
                            <p className="text-gray-500 dark:text-gray-400 text-center py-10">No pending assignments at the moment.</p>
                        ) : (
                            assignments.map((assignment) => (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={assignment._id}
                                    className={`border rounded-xl p-5 ${assignment.status === 'pending' ? 'border-amber-200 bg-amber-50/30 dark:border-amber-900/40 dark:bg-amber-900/10' : 'border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800'}`}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{assignment.title}</h3>
                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                                                Course: <span className="font-semibold text-brand-700 dark:text-brand-400">{assignment.course?.title || "Deleted Course"}</span>
                                            </p>
                                            <div className="flex items-center gap-2 mt-2">
                                                {assignment.student?.profileImage ? (
                                                    <img src={assignment.student.profileImage} alt="" className="w-6 h-6 rounded-full object-cover" />
                                                ) : (
                                                    <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-bold">
                                                        {(assignment.student?.name || "S")[0].toUpperCase()}
                                                    </div>
                                                )}
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{assignment.student?.name}</span>
                                                <span className="text-xs text-gray-400">({assignment.student?.email})</span>
                                            </div>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${assignment.status === 'verified' ? 'bg-green-100 text-green-700' : assignment.status === 'failed' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                                            {assignment.status}
                                        </span>
                                    </div>

                                    <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 mb-4 whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-200">
                                        {assignment.submissionText}
                                    </div>

                                    {assignment.status === 'pending' && (
                                        <div className="flex flex-col gap-3 mt-4">
                                            <input
                                                type="text"
                                                placeholder="Optional feedback..."
                                                value={feedbackInput[assignment._id] || ""}
                                                onChange={(e) => setFeedbackInput({ ...feedbackInput, [assignment._id]: e.target.value })}
                                                className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-600 rounded-lg p-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500"
                                            />
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleVerify(assignment._id, 'verified')}
                                                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-semibold text-sm transition"
                                                >
                                                    ✅ Verify
                                                </button>
                                                <button
                                                    onClick={() => handleVerify(assignment._id, 'failed')}
                                                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-semibold text-sm transition"
                                                >
                                                    ❌ Request Changes
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {assignment.status !== 'pending' && assignment.feedback && (
                                        <div className="mt-3 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg border-l-4 border-gray-400">
                                            <span className="text-xs font-bold text-gray-500 uppercase">Your Feedback:</span>
                                            <p className="text-sm mt-1 text-gray-800 dark:text-gray-200">{assignment.feedback}</p>
                                        </div>
                                    )}
                                </motion.div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MentorDashboard;
