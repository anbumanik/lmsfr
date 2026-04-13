import { useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

function MentorComments() {
  const [comments, setComments] = useState([]);

  const fetchAll = async () => {
    try {
      const token = localStorage.getItem("token");
      // For simplicity, fetch comments by getting all courses comments
      const res = await axios.get("http://localhost:5000/api/course");
      const courses = res.data;
      const all = [];
      for (const c of courses) {
        const r = await axios.get(`http://localhost:5000/api/comments/${c._id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        r.data.forEach((cm) => all.push({ ...cm, courseTitle: c.title }));
      }
      setComments(all);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!mounted) return;
      await fetchAll();
    })();
    return () => { mounted = false; };
  }, []);

  const handleReply = async (commentId, text) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `http://localhost:5000/api/comments/${commentId}/reply`,
        { text },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Reply posted successfully!");
      fetchAll();
    } catch (err) {
      toast.error(err.response?.data?.message || "Reply failed");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-6">💬 Mentor Comments</h1>

        <div className="space-y-6">
          {comments.map((c) => (
            <div key={c._id} className="bg-white dark:bg-gray-800 shadow-sm border border-gray-100 dark:border-gray-700 rounded-2xl p-6 transition-all duration-300">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="font-bold text-lg text-gray-900 dark:text-white">{c.user?.name || "Student"}</div>
                  <div className="text-sm font-medium text-brand-600 dark:text-brand-400 mt-1 flex items-center gap-1.5">
                    <span className="text-lg">📚</span> {c.courseTitle || "Deleted Course"}
                  </div>
                </div>
              </div>

              <div className="text-gray-800 dark:text-gray-200 text-base leading-relaxed mb-6 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700">
                {c.text}
              </div>

              <div className="mt-4">
                <ReplyBox onReply={(text) => handleReply(c._id, text)} />
                <div className="mt-4 space-y-3">
                  {c.replies && c.replies.map((r) => (
                    <div key={r._id} className="ml-8 p-4 bg-brand-50 dark:bg-brand-900/10 border-l-4 border-brand-500 rounded-r-xl">
                      <div className="text-xs font-bold text-brand-600 dark:text-brand-400 uppercase tracking-wider mb-1">Mentor Reply</div>
                      <div className="text-sm text-gray-800 dark:text-gray-200">{r.text}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReplyBox({ onReply }) {
  const [text, setText] = useState("");
  return (
    <div className="flex gap-3">
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white placeholder-gray-400 p-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500/50 transition-all"
        placeholder="Write your professional reply..."
      />
      <button
        onClick={() => { if (text.trim()) { onReply(text); setText(""); } }}
        className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-xl font-semibold shadow hover:shadow-lg transition-all"
        disabled={!text.trim()}
      >
        Reply
      </button>
    </div>
  );
}

export default MentorComments;
