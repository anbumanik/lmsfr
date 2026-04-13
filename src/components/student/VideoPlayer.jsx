import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Maximize, Minimize, Volume2, Volume1, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoPlayer = ({ url, onEnded, title }) => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  // Extract YouTube ID
  const extractYoutubeId = (url) => {
    if (!url) return null;
    const m = url.match(/(?:youtube\.com\/(?:.*v=|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  };

  const ytId = extractYoutubeId(url);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
    }
  };

  const adjustVolume = (delta) => {
    const newVol = Math.max(0, Math.min(1, volume + delta));
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = newVol;
    }
  };

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      setProgress((video.currentTime / video.duration) * 100);
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
    };
  }, []);

  // Handle YouTube specifically
  if (ytId) {
    return (
      <div 
        className={`relative transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFullScreen 
            ? 'fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 md:p-12' 
            : 'w-full'
        }`}
      >
        <div className={`relative w-full shadow-2xl group transition-all duration-500 ${isFullScreen ? 'h-full' : 'aspect-video rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-700'}`}>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=0&controls=1&modestbranding=1&rel=0&iv_load_policy=3&enablejsapi=1`}
            className="w-full h-full bg-black"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title={title || "Course Video"}
          />
          
          {/* Controls Bar for YouTube Overlay */}
          <div className="absolute top-6 right-6 flex gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
             <button 
               onClick={toggleFullScreen}
               className="bg-white/10 hover:bg-white/20 backdrop-blur-xl p-3 rounded-2xl text-white border border-white/10 transition-all shadow-xl"
               title={isFullScreen ? "Exit Theater Mode" : "Theater Mode"}
             >
               {isFullScreen ? <Minimize size={20} /> : <Maximize size={20} />}
             </button>
             {isFullScreen && (
               <button 
                 onClick={() => setIsFullScreen(false)}
                 className="bg-gray-900/40 hover:bg-gray-900 backdrop-blur-xl p-3 rounded-2xl text-white border border-white/10 transition-all shadow-xl"
                 title="Close Video"
               >
                 <X size={20} />
               </button>
             )}
          </div>
        </div>
      </div>
    );
  }

  // Handle Local Video with Full Custom Controls
  return (
    <div 
      ref={containerRef}
      className={`relative transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isFullScreen 
          ? 'fixed inset-0 z-[100] bg-black/95 backdrop-blur-xl flex items-center justify-center' 
          : 'w-full'
      }`}
    >
      <div className={`relative w-full group overflow-hidden ${isFullScreen ? 'h-full' : 'aspect-video rounded-3xl border border-gray-200 dark:border-gray-700 bg-black shadow-2xl'}`}>
        <video
          ref={videoRef}
          src={url}
          className="w-full h-full object-contain"
          onEnded={onEnded}
          onClick={togglePlay}
        />

        {/* Custom Controls Container */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6 md:p-8">
            
            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-white/20 rounded-full mb-6 cursor-pointer relative group/progress">
                <div 
                    className="h-full bg-brand-500 rounded-full relative transition-all duration-300" 
                    style={{ width: `${progress}%` }}
                >
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full scale-0 group-hover/progress:scale-100 transition-transform shadow-lg" />
                </div>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <button 
                        onClick={togglePlay}
                        className="bg-white text-black p-4 rounded-full hover:scale-110 active:scale-95 transition-all shadow-2xl"
                    >
                        {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" className="ml-1" />}
                    </button>

                    <div className="flex items-center gap-4 bg-black/40 backdrop-blur-xl p-2.5 rounded-2xl border border-white/5">
                        <button 
                            onClick={() => adjustVolume(-0.1)} 
                            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                        >
                            <Volume1 size={20} />
                        </button>
                        <div className="w-24 h-1.5 bg-white/20 rounded-full overflow-hidden">
                            <motion.div 
                                className="h-full bg-white" 
                                initial={false}
                                animate={{ width: `${volume * 100}%` }}
                            />
                        </div>
                        <button 
                            onClick={() => adjustVolume(0.1)} 
                            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                        >
                            <Volume2 size={20} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button 
                        onClick={toggleFullScreen}
                        className="bg-white/10 hover:bg-white/20 backdrop-blur-xl p-3.5 rounded-2xl text-white border border-white/5 transition-all shadow-xl"
                    >
                        {isFullScreen ? <Minimize size={24} /> : <Maximize size={24} />}
                    </button>
                    {isFullScreen && (
                        <button 
                            onClick={() => setIsFullScreen(false)}
                            className="bg-red-500/20 hover:bg-red-500/40 text-red-500 hover:text-white backdrop-blur-xl p-3.5 rounded-2xl border border-red-500/20 transition-all shadow-xl"
                        >
                            <X size={24} />
                        </button>
                    )}
                </div>
            </div>
        </div>

        {/* Center Play Indicator */}
        <AnimatePresence>
            {!isPlaying && (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                >
                    <div className="bg-white/10 backdrop-blur-3xl p-10 rounded-full border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                        <Play size={48} className="text-white translate-x-1" fill="white" />
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default VideoPlayer;
