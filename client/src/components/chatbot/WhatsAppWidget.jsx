import { motion } from "framer-motion";
import { FaWhatsapp } from "react-icons/fa";

// Placeholder WhatsApp phone number (country code + number, without '+' or spaces)
// Update this constant whenever the College WhatsApp number changes.
export const COLLEGE_WHATSAPP_NUMBER = "9779800000000";
export const COLLEGE_WHATSAPP_MESSAGE =
  "Hello Saipal College! I would like to inquire about admissions and programs.";

export default function WhatsAppWidget() {
  const whatsappUrl = `https://wa.me/${COLLEGE_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    COLLEGE_WHATSAPP_MESSAGE
  )}`;

  return (
    <div className="fixed bottom-6 left-6 z-[999] font-sans">
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Chat on WhatsApp"
        title="Chat with Saipal College on WhatsApp"
        className="group relative flex items-center justify-center w-14 h-14 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-full shadow-xl border border-white/20 transition-colors"
      >
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366] opacity-30 pointer-events-none" />
        <FaWhatsapp size={28} className="relative z-10" />
        <span className="hidden sm:inline-block absolute left-full ml-3 px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
          Chat on WhatsApp
        </span>
      </motion.a>
    </div>
  );
}
