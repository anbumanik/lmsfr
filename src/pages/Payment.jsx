import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { sendEnrollmentEmail } from "../utils/emailService";

export default function Payment() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/course/${id}`);
        setCourse(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [id]);

  const handleFakePayment = async () => {
    // Simulate calling external gateway and on success call enroll
    try {
      const token = localStorage.getItem("token");
      const userName = localStorage.getItem("userName");
      const userEmail = localStorage.getItem("userEmail");

      // Here you would normally integrate with Stripe/Razorpay etc.
      // For now simulate success
      const res = await axios.post(
        `http://localhost:5000/api/enroll/${id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // ✅ Send Confirmation Email (Receipt) using robust backend data
      try {
        const enrolledData = res.data.enrollment;
        await sendEnrollmentEmail({
          userName: enrolledData.student?.name || userName,
          userEmail: enrolledData.student?.email || userEmail,
          courseTitle: enrolledData.course?.title || course.title,
          coursePrice: enrolledData.course?.price || course.price,
          paymentId: enrolledData._id
        });
      } catch (emailErr) {
        console.error("Receipt email failed but enrollment was successful:", emailErr);
      }

      alert("Payment successful — enrolled! Check your email for the receipt. ✅");
      navigate('/my-courses');
    } catch (err) {
      alert(err.response?.data?.message || "Payment/Enroll failed");
    }
  };

  if (loading) return <p className="p-8">Loading payment...</p>;
  if (!course) return <p className="p-8 text-red-600">Course not found</p>;

  return (
    <div className="p-10 flex flex-col items-center">
      <h2 className="text-3xl font-bold mb-4">Complete Payment</h2>
      <div className="bg-white p-6 rounded-lg shadow w-full max-w-xl">
        <h3 className="text-2xl font-semibold">{course.title}</h3>
        <p className="text-gray-600 mt-2">{course.description}</p>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-lg font-bold">Amount</div>
          <div className="text-2xl text-green-600">₹ {course.price}</div>
        </div>
        <div className="mt-6 flex gap-3">
          <button
            onClick={handleFakePayment}
            className="bg-blue-600 text-white px-6 py-2 rounded"
          >
            Pay with Test Gateway
          </button>
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-200 px-4 py-2 rounded"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
