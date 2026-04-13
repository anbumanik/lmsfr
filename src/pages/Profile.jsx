import { useEffect, useState } from "react";
import API from "../api/auth";
import { useNavigate } from "react-router-dom";
import OptimizedImage from "../components/OptimizedImage";
import { Edit2, Camera, Check, X as CancelIcon } from "lucide-react";

function Profile() {
  const [user, setUser] = useState(null);
  const [editingSkill, setEditingSkill] = useState(false);
  const [editingImage, setEditingImage] = useState(false);
  const [tempSkill, setTempSkill] = useState("");
  const [tempImage, setTempImage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await API.get("/profile");
        setUser(res.data);
        setTempSkill(res.data.skill || "");
        setTempImage(res.data.profileImage || "");
      } catch (error) {
        console.log("Profile Fetch Error:", error);
        localStorage.removeItem("token");
        navigate("/login");
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleSaveProfile = async (updates) => {
    try {
      const res = await API.put("/profile", updates);
      setUser(res.data);
      setEditingSkill(false);
      setEditingImage(false);
    } catch (error) {
      console.log("Update Error:", error);
      alert("Failed to update profile.");
    }
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 py-12 px-4 transition-colors duration-300">
      <div className="bg-white dark:bg-gray-800 shadow-2xl rounded-[2rem] p-8 w-full max-w-md border border-gray-100 dark:border-gray-700 relative overflow-hidden transition-colors duration-300">
        
        {/* Subtle background glow */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-brand-600/10 to-purple-600/10 pointer-events-none"></div>

        <h2 className="text-3xl font-extrabold text-center mb-10 text-gray-900 dark:text-white relative z-10 flex items-center justify-center gap-3">
          <span className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-xl text-brand-600 dark:text-brand-400">👤</span>
          Profile
        </h2>

        {!user ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4">
            <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 animate-pulse font-medium">Fetching profile...</p>
          </div>
        ) : (
          <div className="space-y-8 relative z-10">
            
            {/* Profile Image Section */}
            <div className="flex flex-col items-center gap-4 group">
              <div className="relative w-32 h-32">
                <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-white dark:border-gray-700 shadow-xl ring-1 ring-gray-100 dark:ring-gray-800">
                  {user.profileImage ? (
                    <OptimizedImage 
                      src={user.profileImage} 
                      alt={user.name} 
                      containerClassName="w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
                      {user.name[0].toUpperCase()}
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => setEditingImage(true)}
                  className="absolute -bottom-2 -right-2 p-3 bg-brand-600 hover:bg-brand-500 text-white rounded-2xl shadow-lg transition-all scale-90 group-hover:scale-100 active:scale-90"
                  title="Edit Profile Image"
                >
                  <Camera className="w-5 h-5" />
                </button>
              </div>

              {editingImage && (
                <div className="w-full space-y-3 mt-2 animate-in fade-in slide-in-from-top-4 duration-300">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest px-1">Profile Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={tempImage}
                      onChange={(e) => setTempImage(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="flex-1 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all dark:text-white"
                    />
                    <button
                      onClick={() => handleSaveProfile({ profileImage: tempImage })}
                      className="bg-brand-600 text-white p-3 rounded-2xl hover:bg-brand-500 shadow-lg shadow-brand-500/20 active:scale-95 transition-all"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingImage(false);
                        setTempImage(user.profileImage || "");
                      }}
                      className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 p-3 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-600 active:scale-95 transition-all"
                    >
                      <CancelIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-gray-50 dark:bg-gray-900/50 p-6 rounded-[2rem] border border-gray-100 dark:border-gray-800 space-y-6">
              
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Personal Info</label>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm">📛</span>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Full Name</p>
                      <p className="font-bold text-gray-900 dark:text-white">{user.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm">📧</span>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Email Address</p>
                      <p className="font-bold text-gray-900 dark:text-white">{user.email}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
                <div className="flex items-center justify-between mb-3 px-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                    {user.role === 'mentor' ? 'Professional Role' : 'Platform Role'}
                  </label>
                  {user.role === "mentor" && !editingSkill && (
                    <button
                      onClick={() => setEditingSkill(true)}
                      className="text-xs font-extrabold text-brand-600 dark:text-brand-400 flex items-center gap-1 hover:underline"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  )}
                </div>

                {editingSkill ? (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tempSkill}
                        onChange={(e) => setTempSkill(e.target.value)}
                        placeholder="e.g. MERN Developer"
                        className="flex-1 p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl outline-none focus:ring-2 focus:ring-brand-500 text-sm transition-all dark:text-white"
                      />
                      <button
                        onClick={() => handleSaveProfile({ skill: tempSkill })}
                        className="bg-brand-600 text-white p-3 rounded-2xl hover:bg-brand-500 shadow-md active:scale-95 transition-all"
                      >
                        <Check className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingSkill(false);
                          setTempSkill(user.skill || "");
                        }}
                        className="bg-gray-100 dark:bg-gray-700 p-3 rounded-2xl hover:bg-gray-200 dark:hover:bg-gray-600 active:scale-95 transition-all"
                      >
                        <CancelIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
                    <span className="font-bold text-gray-800 dark:text-gray-200">
                      {user.role === 'mentor' ? (user.skill || "Associate Mentor") : "Student Learner"}
                    </span>
                    <span className="px-3 py-1 bg-brand-50 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400 text-[10px] uppercase font-black tracking-tighter rounded-full border border-brand-100 dark:border-brand-800/50">
                      {user.role}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-brand-600 dark:hover:bg-brand-500 dark:hover:text-white transition-all shadow-xl shadow-gray-200 dark:shadow-none active:scale-[0.98]"
            >
              <span>Logout Account</span>
              <span className="text-xl">🚪</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;