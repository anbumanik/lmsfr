import { useEffect, useState } from "react";
import axios from "axios";

function Admin() {
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({
    totalCourses: 0,
    totalStudents: 0,
    totalRevenue: 0,
  });

  /* =====================================================
     ✅ FETCH DATA
  ===================================================== */
  const fetchData = async () => {
    const res = await axios.get("http://localhost:5000/api/course");
    return res.data;
  };

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const data = await fetchData();
        if (!mounted) return;

        setCourses(data);
        setStats({
          totalCourses: data.length,
          totalStudents: 0,
          totalRevenue: data.reduce((acc, course) => acc + (course.price || 0), 0),
        });
      } catch (error) {
        console.log(error);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  /* =====================================================
     ✅ DELETE COURSE
  ===================================================== */
  const handleDelete = async (id) => {
    if (!window.confirm("Delete Course?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/course/${id}`);

      // Optimistically update UI without full refetch
      setCourses((prev) => prev.filter((c) => c._id !== id));

      setStats((prev) => {
        const deletedCourse = courses.find((c) => c._id === id) || { price: 0 };
        const newTotal = Math.max(0, prev.totalCourses - 1);
        const newRevenue = Math.max(0, prev.totalRevenue - (deletedCourse.price || 0));
        return {
          ...prev,
          totalCourses: newTotal,
          totalRevenue: newRevenue,
        };
      });

      // Small success feedback
      alert("Course Deleted ✅");
    } catch (error) {
      console.log("Delete Error:", error);
      alert(error.response?.data?.message || "Delete failed ❌");
    }
  };

  return (
    <div className="p-8">

      <h2 className="text-3xl font-bold mb-6">
        👑 Admin Dashboard
      </h2>

      {/* ================= STATS ================= */}
      <div className="grid grid-cols-3 gap-6 mb-10">

        <div className="bg-blue-500 text-white p-6 rounded-xl">
          <h3 className="text-xl">Total Courses</h3>
          <p className="text-3xl font-bold">
            {stats.totalCourses}
          </p>
        </div>

        <div className="bg-green-500 text-white p-6 rounded-xl">
          <h3 className="text-xl">Total Revenue</h3>
          <p className="text-3xl font-bold">
            ₹ {stats.totalRevenue}
          </p>
        </div>

        <div className="bg-purple-500 text-white p-6 rounded-xl">
          <h3 className="text-xl">Total Students</h3>
          <p className="text-3xl font-bold">
            {stats.totalStudents}
          </p>
        </div>

      </div>

      {/* ================= COURSE LIST ================= */}

      <h3 className="text-2xl font-bold mb-4">
        📚 All Courses
      </h3>

      <div className="flex flex-wrap gap-6">

        {courses.map((course) => (
          <div
            key={course._id}
            className="bg-white shadow-xl rounded-2xl p-5 w-80"
          >
            {course.image && (
              <img
                src={course.image}
                className="rounded-xl w-full h-40 object-cover mb-3"
              />
            )}

            <h3 className="text-lg font-bold">
              {course.title}
            </h3>

            <p className="text-gray-600 text-sm">
              {course.description}
            </p>

            <h4 className="text-green-600 font-bold mt-2">
              ₹ {course.price}
            </h4>

            <button
              onClick={() => handleDelete(course._id)}
              className="bg-red-600 text-white px-3 py-1 rounded-lg mt-3"
            >
              🗑 Delete
            </button>

          </div>
        ))}

      </div>

    </div>
  );
}

export default Admin;