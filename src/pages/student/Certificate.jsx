import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Award, Download, ChevronLeft, Share2, Linkedin, Instagram, X } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

export default function Certificate() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [course, setCourse] = useState(null);
    const [userName, setUserName] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showShareModal, setShowShareModal] = useState(false);

    const certificateRef = useRef(null);

    useEffect(() => {
        const fetchCertificateData = async () => {
            try {
                const token = localStorage.getItem("token");
                const storedName = localStorage.getItem("userName");

                if (!token) {
                    setError("User not authenticated.");
                    return;
                }

                setUserName(storedName || "Student");

                // 1. Verify Completion Status
                const statusRes = await axios.get(`http://localhost:5000/api/enroll/status/${id}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });

                if (!statusRes.data.isCompleted) {
                    setError("Course is not marked as completed yet.");
                    setLoading(false);
                    return;
                }

                // 2. Fetch Course Data for Certificate Details
                const courseRes = await axios.get(`http://localhost:5000/api/course/${id}`);
                setCourse(courseRes.data);
                setLoading(false);

            } catch (err) {
                console.error("Certificate fetch error:", err);
                setError("Failed to load certificate data.");
                setLoading(false);
            }
        };

        fetchCertificateData();
    }, [id]);

    const downloadPDF = async () => {
        const element = certificateRef.current;
        if (!element) return;

        try {
            const canvas = await html2canvas(element, {
                scale: 2, // High quality 
                useCORS: true
            });
            const imgData = canvas.toDataURL("image/png");

            const pdf = new jsPDF("landscape", "mm", "a4");
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

            pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
            pdf.save(`${userName}_${course?.title || "Certificate"}.pdf`.replace(/\s+/g, '_'));
        } catch (err) {
            console.error("PDF generation failed", err);
            alert("Failed to generate PDF. Please try again.");
        }
    };

    // ----- SHARE HANDLERS -----
    const handleShareLinkedIn = () => {
        // LinkedIn share URL format
        const shareUrl = encodeURIComponent(`http://localhost:5173/certificate/${id}`);
        const title = encodeURIComponent(`I just completed ${course?.title} on LearnFlow LMS!`);
        const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&summary=${title}`;
        window.open(linkedInUrl, '_blank', 'width=600,height=600');
    };

    const handleShareInstagram = async () => {
        // Instagram doesn't allow direct web links to pre-fill posts. 
        // Best UX: Download as Image directly so they can post it.
        const element = certificateRef.current;
        if (!element) return;
        try {
            const canvas = await html2canvas(element, { scale: 2, useCORS: true });
            const link = document.createElement("a");
            link.download = `${userName}_Certificate.png`.replace(/\s+/g, '_');
            link.href = canvas.toDataURL("image/png");
            link.click();
            alert("Image downloaded! You can now open Instagram and post this image to your feed or story.");
        } catch (err) {
            console.error("Failed to create image for Instagram", err);
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center flex-col gap-4 transition-colors">
            <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-gray-600 dark:text-gray-400 font-medium">Verifying Credentials...</p>
        </div>
    );

    if (error) return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center flex-col p-6 transition-colors">
            <div className="bg-white dark:bg-gray-800 p-10 rounded-3xl shadow-sm border border-red-100 dark:border-red-900/30 max-w-lg text-center transition-colors">
                <span className="text-6xl mb-6 block drop-shadow-sm">🔒</span>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Certificate Locked</h2>
                <p className="text-gray-600 dark:text-gray-400 mb-8">{error}</p>
                <button
                    onClick={() => navigate(`/course/${id}`)}
                    className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition"
                >
                    Return to Course
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-12 px-6 font-sans transition-colors duration-300">
            <div className="max-w-5xl mx-auto">

                {/* Top Action Bar */}
                <div className="flex justify-between items-center mb-8">
                    <button
                        onClick={() => navigate(`/course/${id}`)}
                        className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white font-semibold bg-white dark:bg-gray-800 px-5 py-2.5 rounded-xl shadow-sm transition-colors"
                    >
                        <ChevronLeft className="w-5 h-5" /> Back to Course
                    </button>

                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowShareModal(true)}
                            className="flex items-center gap-2 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 px-6 py-2.5 rounded-xl font-bold shadow-sm hover:shadow transition-all"
                        >
                            <Share2 className="w-5 h-5" /> Share
                        </button>

                        <button
                            onClick={downloadPDF}
                            className="flex items-center gap-2 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white px-6 py-2.5 rounded-xl font-bold shadow-md hover:shadow-lg transition-all"
                        >
                            <Download className="w-5 h-5" /> Download PDF
                        </button>
                    </div>
                </div>

                {/* Certificate Container (A4 Landscape aspect ratio logic) */}
                <div className="w-full overflow-x-auto pb-8 custom-scrollbar flex justify-center">
                    <div
                        ref={certificateRef}
                        className="w-[1123px] h-[794px] min-w-[1123px] bg-white relative overflow-hidden shadow-2xl flex flex-col justify-center items-center"
                        style={{
                            backgroundImage: 'url("https://grainy-gradients.vercel.app/noise.svg")',
                        }}
                    >
                        {/* Elegant Background Design */}
                        <div className="absolute inset-0 border-[24px] border-brand-900/5 m-4"></div>
                        <div className="absolute inset-0 border-2 border-brand-600/30 m-6"></div>

                        {/* Corner Ornaments */}
                        <div className="absolute top-0 left-0 w-64 h-64 bg-brand-600/10 rounded-br-full blur-3xl"></div>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-bl-full blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-800/5 rounded-tr-full blur-3xl"></div>
                        <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-500/10 rounded-tl-full blur-3xl"></div>

                        {/* Certificate Content */}
                        <div className="relative z-10 text-center px-24 py-16 flex flex-col items-center justify-between h-full w-full">

                            <div className="mb-4">
                                <div className="flex justify-center mb-6 text-brand-600">
                                    <Award className="w-24 h-24" strokeWidth={1.5} />
                                </div>
                                <h1 className="text-5xl tracking-[0.2em] font-serif text-gray-900 uppercase font-light">
                                    Certificate of Completion
                                </h1>
                                <div className="h-1 w-32 bg-brand-500 mx-auto mt-6"></div>
                            </div>

                            <div className="space-y-6 w-full flex-grow flex flex-col justify-center">
                                <p className="text-2xl text-gray-500 italic font-serif">
                                    This is to proudly present that
                                </p>

                                <h2 className="text-6xl font-black text-brand-900 tracking-tight my-4 font-serif capitalize">
                                    {userName}
                                </h2>

                                <p className="text-2xl text-gray-500 italic max-w-2xl mx-auto font-serif">
                                    has successfully completed the masterclass
                                </p>

                                <h3 className="text-4xl font-bold text-gray-800 tracking-wide mb-2 uppercase">
                                    {course?.title || "Course Title"}
                                </h3>
                            </div>

                            {/* Signatures & Footer info */}
                            <div className="w-full flex justify-between items-end mt-12 px-16">
                                <div className="text-center">
                                    <div className="border-b-2 border-gray-300 w-48 mb-2 pb-2">
                                        <span className="font-script text-3xl text-gray-800">LearnFlow Instructor</span>
                                    </div>
                                    <p className="text-gray-500 font-semibold tracking-wide uppercase text-sm">Course Instructor</p>
                                </div>

                                <div className="flex flex-col items-center">
                                    <div className="w-24 h-24 bg-brand-600 rounded-full flex items-center justify-center mb-3 shadow-[0_0_20px_rgba(79,70,229,0.3)]">
                                        <span className="text-white font-serif font-bold text-xl tracking-tight leading-tight text-center">
                                            LEARN<br />FLOW
                                        </span>
                                    </div>
                                    <p className="text-brand-900 font-bold tracking-widest text-sm">VERIFIED</p>
                                </div>

                                <div className="text-center">
                                    <div className="border-b-2 border-gray-300 w-48 mb-2 pb-2">
                                        <span className="text-xl text-gray-800 font-serif">
                                            {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 font-semibold tracking-wide uppercase text-sm">Date of Issue</p>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>

            {/* SHARE MODAL */}
            {showShareModal && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-sm w-full relative shadow-2xl animate-in fade-in zoom-in duration-200 border border-gray-100 dark:border-gray-700">
                        <button
                            onClick={() => setShowShareModal(false)}
                            className="absolute top-4 right-4 text-gray-400 dark:text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition bg-gray-100 dark:bg-gray-700 rounded-full p-2"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="text-center mb-8">
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Share Achievement</h3>
                            <p className="text-gray-500 dark:text-gray-400 text-sm">Let your network know you mastered this skill!</p>
                        </div>

                        <div className="space-y-4">
                            <button
                                onClick={handleShareLinkedIn}
                                className="w-full flex items-center justify-center gap-3 bg-[#0a66c2] hover:bg-[#004182] text-white py-3.5 rounded-xl font-bold transition-colors shadow-sm"
                            >
                                <Linkedin className="w-5 h-5" /> Post to LinkedIn
                            </button>

                            <button
                                onClick={handleShareInstagram}
                                className="w-full flex items-center justify-center gap-3 bg-gradient-to-tr from-[#f09433] via-[#e6683c] to-[#bc1888] hover:opacity-90 text-white py-3.5 rounded-xl font-bold transition-opacity shadow-sm"
                            >
                                <Instagram className="w-5 h-5" /> Share to Instagram
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
