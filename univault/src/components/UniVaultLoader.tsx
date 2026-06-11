import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface UniVaultLoaderProps {
  isLoading: boolean;
}

const UniVaultLoader: React.FC<UniVaultLoaderProps> = ({ isLoading }) => {
  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#03030b]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.4, ease: 'easeInOut' } }}
        >
          {/* Injecting CSS Keyframe Animation directly */}
          <style>{`
            @keyframes rollAcross {
              0% {
                transform: translateX(-120px) rotate(0deg);
              }
              50% {
                transform: translateX(120px) rotate(360deg);
              }
              100% {
                transform: translateX(-120px) rotate(0deg);
              }
            }
            .rolling-logo {
              animation: rollAcross 4s infinite ease-in-out;
            }
          `}</style>

          <div className="relative flex flex-col items-center">
            {/* Rolling Logo Graphic Area */}
            <div className="h-16 flex items-center justify-center">
              <div className="rolling-logo flex items-center justify-center">
                {/* SVG representing a stylized Vault Wheel / Gear */}
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 100 100"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="text-indigo-400 filter drop-shadow-[0_0_12px_rgba(99,102,241,0.5)]"
                >
                  {/* Outer notched wheel gear rim */}
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="6" strokeDasharray="12 6" />
                  
                  {/* Inner secondary rim */}
                  <circle cx="50" cy="50" r="28" stroke="currentColor" strokeWidth="4" />
                  
                  {/* Spokes of the vault wheel */}
                  <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="4" />
                  <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="4" />
                  <line x1="22" y1="22" x2="78" y2="78" stroke="currentColor" strokeWidth="4" />
                  <line x1="22" y1="78" x2="78" y2="22" stroke="currentColor" strokeWidth="4" />
                  
                  {/* Center locking cylinder */}
                  <circle cx="50" cy="50" r="12" fill="#03030b" stroke="currentColor" strokeWidth="4" />
                  <circle cx="50" cy="50" r="4" fill="currentColor" />
                </svg>
              </div>
            </div>

            {/* Horizontal Track Line */}
            <div className="w-72 h-[1px] bg-gradient-to-r from-transparent via-slate-800 to-transparent mt-1.5 relative">
              {/* Inner glowing core for the track */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent blur-[1px]" />
            </div>

            {/* Loading text messages */}
            <div className="mt-8 flex flex-col items-center gap-1.5">
              <h2 className="text-sm font-extrabold tracking-widest text-slate-100 uppercase">
                UniVault
              </h2>
              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest animate-pulse">
                Unlocking Vault Resources...
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default UniVaultLoader;
