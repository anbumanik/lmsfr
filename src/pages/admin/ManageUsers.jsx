import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

function ManageUsers() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("http://localhost:5000/api/auth/users", {
                headers: { Authorization: `Bearer ${token}` }
            });
            setUsers(res.data);
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete user ${name}?`)) return;

        try {
            const token = localStorage.getItem("token");
            await axios.delete(`http://localhost:5000/api/auth/users/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("User deleted successfully.");
            setUsers(users.filter(u => u._id !== id));
        } catch (error) {
            alert("Failed to delete user.");
            console.log(error);
        }
    };

    const handleRoleChange = async (id, newRole) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/auth/users/${id}/role`, { role: newRole }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("User role updated successfully.");
            setUsers(users.map(u => u._id === id ? { ...u, role: newRole } : u));
        } catch (error) {
            alert("Failed to update user role.");
            console.log(error);
        }
    };

    const handleApprove = async (id, name) => {
        try {
            const token = localStorage.getItem("token");
            await axios.put(`http://localhost:5000/api/auth/users/${id}/approve`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            alert("Mentor approved successfully!");
            setUsers(users.map(u => u._id === id ? { ...u, isApproved: true } : u));
        } catch (error) {
            alert("Failed to approve mentor.");
            console.log(error);
        }
    };

    if (loading) return <div className="p-10 text-center">Loading users...</div>;

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-8 transition-colors duration-300">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">👥 Manage Users</h1>
                    <Link to="/admin/dashboard" className="bg-brand-100 text-brand-700 px-4 py-2 rounded-lg font-semibold hover:bg-brand-200 transition">
                        Back to Dashboard
                    </Link>
                </div>

                <div className="bg-white dark:bg-gray-800 shadow-sm rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 text-left">
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300">Profile</th>
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300">Name</th>
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300">Email</th>
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300">Role</th>
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300">Status</th>
                                    <th className="p-4 font-bold text-gray-700 dark:text-gray-300 text-center">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user._id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                        <td className="p-4">
                                            {user.profileImage ? (
                                                <img src={user.profileImage} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-700 dark:text-brand-400 font-bold">
                                                    {(user.name || "U")[0].toUpperCase()}
                                                </div>
                                            )}
                                        </td>
                                        <td className="p-4 font-semibold text-gray-900 dark:text-white">{user.name}</td>
                                        <td className="p-4 text-gray-600 dark:text-gray-300">{user.email}</td>
                                        <td className="p-4">
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                                disabled={user.role === 'admin'}
                                                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider outline-none cursor-pointer border-none
                                                ${user.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                                                        user.role === 'mentor' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                            'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'}`}
                                            >
                                                <option value="student" className="text-black dark:text-white bg-white dark:bg-gray-800">Student</option>
                                                <option value="mentor" className="text-black dark:text-white bg-white dark:bg-gray-800">Mentor</option>
                                                <option value="admin" className="text-black dark:text-white bg-white dark:bg-gray-800">Admin</option>
                                            </select>
                                        </td>
                                        <td className="p-4">
                                            {user.role === 'mentor' ? (
                                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.isApproved ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'}`}>
                                                    {user.isApproved ? 'Approved' : 'Pending'}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400 text-sm">—</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center flex items-center justify-center gap-2">
                                            {user.role === 'mentor' && !user.isApproved && (
                                                <button
                                                    onClick={() => handleApprove(user._id, user.name)}
                                                    className="bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 px-3 py-1.5 rounded-lg text-sm font-semibold transition"
                                                >
                                                    Approve
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(user._id, user.name)}
                                                className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 px-3 py-1.5 rounded-lg text-sm font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                                                disabled={user.role === 'admin'}
                                            >
                                                {user.role === 'admin' ? 'Protected' : 'Delete'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ManageUsers;
