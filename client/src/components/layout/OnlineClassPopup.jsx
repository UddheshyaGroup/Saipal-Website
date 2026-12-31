import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, ArrowRight, QrCode } from "lucide-react";

// Redirect target when clicking "Click Here to Register"
export const ONLINE_CLASS_REGISTER_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSfgMwr1RTaLM4MEHGcppEPP0qM97Y1sgC8n77hiEjjquGTKCw/viewform";

export default function OnlineClassPopup({ onClose }) {
  const [isOpen, setIsOpen] = useState(true);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          onClick={handleClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.9, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 20, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="relative w-fit max-w-[92vw] bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close popup"
              className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white flex items-center justify-center shadow-lg transition cursor-pointer"
            >
              <X size={18} />
            </button>

            {/* Poster Image */}
            <div className="overflow-y-auto flex items-center justify-center">
              <img
                src="/free-online-classes.webp"
                alt="Free Online Classes for SEE Appearing Students - Saipal Academy"
                className="block w-auto max-w-full max-h-[76vh] object-contain"
              />
            </div>

            {/* Footer Action Bar */}
            <div className="p-4 sm:p-5 bg-white flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-700 text-center sm:text-left">
                <QrCode size={18} className="text-[#2E3192] shrink-0" />
                <span>Scan QR in poster or click to register</span>
              </div>

              <a
                href={ONLINE_CLASS_REGISTER_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={handleClose}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#00AEEF] hover:bg-[#2E3192] text-white font-bold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md transition whitespace-nowrap"
              >
                Click Here to Register
                <ArrowRight size={15} />
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
