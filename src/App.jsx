import { Routes, Route, Navigate } from "react-router-dom";
import { lazy, Suspense } from "react";

/* ================= Pages (Lazy Loaded) ================= */
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Profile = lazy(() => import("./pages/Profile"));
const Admin = lazy(() => import("./pages/Admin"));
const CourseDetail = lazy(() => import("./pages/student/CourseDetail"));
const Landing = lazy(() => import("./pages/Landing"));

/* ================= Components ================= */
import PrivateRoute from "./components/PrivateRoute";
import Navbar from "./components/Navbar";
const MentorDashboard = lazy(() => import("./pages/mentor/MentorDashboard"));
const MentorComments = lazy(() => import("./pages/mentor/Comments"));
import Chatbot from "./components/Chatbot";
import Footer from "./components/Footer";

/* ================= Admin Pages ================= */
const AddCourse = lazy(() => import("./pages/admin/AddCourse"));
const ManageUsers = lazy(() => import("./pages/admin/ManageUsers"));

const MyCourses = lazy(() => import("./pages/student/MyCourses"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const Payment = lazy(() => import("./pages/Payment"));
const Certificate = lazy(() => import("./pages/student/Certificate"));
const Wishlist = lazy(() => import("./pages/student/Wishlist"));
import { Toaster } from "react-hot-toast";

// Loading Spinner for Suspense
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin"></div>
  </div>
);

function App() {
  const HomeRedirect = () => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    if (!token) return <Navigate to="/login" />;
    return role === "admin" ? <Navigate to="/admin" /> : <Navigate to="/courses" />;
  };

  return (
    <>
      <Toaster position="top-center" />
      {/* ✅ Navbar Always Visible */}
      <Navbar />

      {/* ✅ AI Chatbot Widget (Only visible when logged in internally) */}
      <Chatbot />

      <Suspense fallback={<PageLoader />}>
        <Routes>

          {/* Landing */}
          <Route path="/" element={<Landing />} />

          {/* ================= AUTH ================= */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ================= PROTECTED ================= */}

          {/* Profile */}
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />

          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute adminOnly>
                <AdminDashboard />
              </PrivateRoute>
            }
          />

          {/* Admin Page (Main Courses List) */}
          <Route
            path="/admin"
            element={
              <PrivateRoute adminOnly>
                <Admin />
              </PrivateRoute>
            }
          />

          {/* Add Course */}
          <Route
            path="/admin/add-course"
            element={
              <PrivateRoute adminOnly>
                <AddCourse />
              </PrivateRoute>
            }
          />

          {/* Admin Manage Users */}
          <Route
            path="/admin/users"
            element={
              <PrivateRoute adminOnly>
                <ManageUsers />
              </PrivateRoute>
            }
          />

          {/* ================= MENTOR ================= */}
          <Route
            path="/mentor/dashboard"
            element={
              <PrivateRoute mentorOnly>
                <MentorDashboard />
              </PrivateRoute>
            }
          />

          {/* Mentor Comments */}
          <Route
            path="/mentor/comments"
            element={
              <PrivateRoute mentorOnly>
                <MentorComments />
              </PrivateRoute>
            }
          />

          {/* ================= STUDENT ================= */}

          {/* All Courses (public) */}
          <Route path="/courses" element={<MyCourses />} />

          {/* My Courses (protected, shows only enrolled courses) */}
          <Route
            path="/my-courses"
            element={
              <PrivateRoute>
                <MyCourses fetchMy={true} />
              </PrivateRoute>
            }
          />

          {/* Wishlist (protected) */}
          <Route
            path="/wishlist"
            element={
              <PrivateRoute>
                <Wishlist />
              </PrivateRoute>
            }
          />

          {/* Course Detail */}
          <Route path="/course/:id" element={<CourseDetail />} />

          {/* Payment (protected) */}
          <Route
            path="/pay/:id"
            element={
              <PrivateRoute>
                <Payment />
              </PrivateRoute>
            }
          />

          {/* Certificate (protected) */}
          <Route
            path="/certificate/:id"
            element={
              <PrivateRoute>
                <Certificate />
              </PrivateRoute>
            }
          />

        </Routes>
      </Suspense>
      <Footer />
    </>
  );
}

export default App;