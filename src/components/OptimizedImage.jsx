import React, { useState, memo } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * OptimizedImage Component
 * Handles lazy loading, blur-up effect, and displays a pulse placeholder while loading.
 */
const OptimizedImage = ({ src, alt, className = "", containerClassName = "", ...props }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  return (
    <div className={`relative overflow-hidden bg-gray-100 dark:bg-gray-800/50 ${containerClassName}`}>
      {/* Pulse Placeholder */}
      <AnimatePresence>
        {!isLoaded && !hasError && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-10 animate-pulse bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-800 dark:to-gray-900"
          />
        )}
      </AnimatePresence>

      {/* Error State */}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-400">
          <span className="text-xs font-medium italic">Image unavailable</span>
        </div>
      )}

      {/* Actual Image */}
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setHasError(true);
          setIsLoaded(true);
        }}
        initial={{ opacity: 0, filter: "blur(10px)", scale: 1.05 }}
        animate={{
          opacity: isLoaded ? 1 : 0,
          filter: isLoaded ? "blur(0px)" : "blur(10px)",
          scale: isLoaded ? 1 : 1.05,
        }}
        transition={{
          duration: 0.7,
          ease: [0.4, 0, 0.2, 1],
        }}
        className={`w-full h-full object-cover transition-colors duration-300 ${className}`}
        {...props}
      />
    </div>
  );
};

export default memo(OptimizedImage);
