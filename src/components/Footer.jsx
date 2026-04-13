import { memo } from "react";
import { MapPin, Instagram, Linkedin } from "lucide-react";

const Footer = memo(function Footer() {
    return (
        <footer className="py-12 bg-[#050505] border-t border-gray-900 mt-auto transition-colors duration-300 text-center relative overflow-hidden">
            {/* Subtle Background Glow */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-brand-500/50 to-transparent"></div>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-brand-500/5 blur-[80px] pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row items-center justify-center md:justify-between gap-8 mb-10 max-w-5xl mx-auto border-b border-gray-800 pb-10">
                    {/* Location */}
                    <div className="flex items-center gap-3 text-gray-300 group">
                        <div className="p-3 rounded-full bg-gray-900 border border-gray-800 group-hover:border-brand-500/50 group-hover:bg-brand-900/20 transition-all duration-300">
                            <MapPin className="w-6 h-6 text-brand-400 group-hover:text-brand-300" />
                        </div>
                        <div className="text-left">
                            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-0.5">Headquarters</p>
                            <span className="font-semibold text-lg tracking-tight text-white group-hover:text-brand-100 transition-colors">Coimbatore, Live Location</span>
                        </div>
                    </div>

                    {/* Social Links */}
                    <div className="flex items-center gap-4">
                        <a
                            href="https://www.instagram.com/a7_pixels?utm_source=qr&igsh=MTk1dzZ2NzMwNnpueg=="
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 px-6 py-3 rounded-full bg-gray-900 border border-gray-800 hover:border-pink-500/50 hover:bg-gradient-to-r hover:from-pink-900/30 hover:to-purple-900/30 text-gray-300 hover:text-white transition-all duration-300 group"
                        >
                            <Instagram className="w-5 h-5 text-gray-400 group-hover:text-pink-400 transition-colors" />
                            <span className="font-semibold">Instagram</span>
                        </a>

                        <a
                            href="https://www.linkedin.com/in/anbumani07"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 px-6 py-3 rounded-full bg-gray-900 border border-gray-800 hover:border-blue-500/50 hover:bg-gradient-to-r hover:from-blue-900/30 hover:to-cyan-900/30 text-gray-300 hover:text-white transition-all duration-300 group"
                        >
                            <Linkedin className="w-5 h-5 text-gray-400 group-hover:text-blue-400 transition-colors" />
                            <span className="font-semibold">LinkedIn</span>
                        </a>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between max-w-5xl mx-auto gap-4">
                    <div className="text-sm font-medium text-gray-500">
                        © {new Date().getFullYear()} <span className="text-white font-bold tracking-wide">a7 pixels</span>
                    </div>
                    <div className="text-sm font-medium text-gray-600 flex items-center gap-1.5">
                        Premium MERN LMS <span className="w-1 h-1 rounded-full bg-brand-500 inline-block"></span> Designed with precision.
                    </div>
                </div>
            </div>
        </footer>
    );
});

export default Footer;
