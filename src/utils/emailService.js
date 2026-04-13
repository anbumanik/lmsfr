import emailjs from "@emailjs/browser";

/**
 * Sends an enrollment confirmation email to the user.
 * @param {Object} details - The receipt details.
 * @param {string} details.userName - Name of the user.
 * @param {string} details.userEmail - Email of the user.
 * @param {string} details.courseTitle - Title of the course.
 * @param {number} details.coursePrice - Price of the course.
 * @param {string} details.paymentId - Unique payment/receipt reference.
 */
export const sendEnrollmentEmail = async (details) => {
  const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID || "service_quqfbjc";
  const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || "template_p5eci8o";
  const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || "vODvN3b3tmzDlGLl5";

  const templateParams = {
    user_name: details.userName,
    user_email: details.userEmail,
    course_title: details.courseTitle,
    course_price: details.coursePrice,
    receipt_id: details.paymentId || `REC-${Date.now()}`,
    reply_to: "noreply@lms.com",
  };

  console.log("Sending email with params:", templateParams);

  try {
    const response = await emailjs.send(serviceId, templateId, templateParams, publicKey);
    console.log("Email sent successfully! ✅", response.status, response.text);
    return response;
  } catch (error) {
    console.error("Failed to send email. ❌", error);
    throw error;
  }
};
