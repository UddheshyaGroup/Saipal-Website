import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Download,
  Lock,
  Unlock,
  FileText,
  Image as ImageIcon,
  ExternalLink,
  CheckCircle2,
} from "lucide-react";
import Input from "../components/layout/resuables/Input";
import Toast from "../components/layout/resuables/Toast";
import { cmsService, cmsBus } from "../services/cmsService";
import { emailService } from "../services/emailService";

const UNLOCK_STORAGE_KEY = "saipal_college_calendar_unlocked";

export default function AcademicCalendar() {
  const [calendar, setCalendar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    studentClass: "",
  });

  const [status, setStatus] = useState({
    submitting: false,
    info: { error: false, msg: null },
  });

  useEffect(() => {
    let cancelled = false;
    const fetchCalendar = async () => {
      try {
        const active = await cmsService.getActiveAcademicCalendar("college");
        if (cancelled) return;
        setCalendar(active);
        if (active?.id) {
          const storedId = sessionStorage.getItem(UNLOCK_STORAGE_KEY);
          if (storedId && storedId === String(active.id)) {
            setUnlocked(true);
          }
        }
      } catch (err) {
        console.error("Failed to load academic calendar:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchCalendar();
    const handleCmsChange = () => fetchCalendar();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => {
      cancelled = true;
      cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
    };
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const clearStatus = () => {
    setStatus((prev) => ({ ...prev, info: { error: false, msg: null } }));
  };

  const triggerDownload = async (cal) => {
    if (!cal) return;
    const downloadUrl = cmsService.getAcademicCalendarFileUrl(cal.id, {
      inline: false,
      division: "college",
    });

    try {
      const res = await fetch(downloadUrl);
      if (!res.ok) throw new Error("Download failed");
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      const ext = cal.fileType === "pdf" ? ".pdf" : "";
      const baseName = cal.fileName || "Saipal-College-Academic-Calendar";
      a.download =
        ext && !baseName.toLowerCase().endsWith(".pdf")
          ? `${baseName}${ext}`
          : baseName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 5000);
    } catch {
      // Fallback to direct file URL if blob fetch is blocked
      window.open(cal.fileUrl || downloadUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!calendar) return;

    const cleanName = formData.name.trim();
    const cleanEmail = formData.email.trim();
    const cleanPhone = formData.phone.trim();
    const cleanClass = formData.studentClass.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !cleanClass) {
      setStatus({
        submitting: false,
        info: { error: true, msg: "Please fill in all required fields." },
      });
      return;
    }

    setStatus({ submitting: true, info: { error: false, msg: null } });

    const subject = `Academic Calendar Download Request — ${cleanName} (${cleanClass})`;
    const htmlContent = `
      <h3>College Academic Calendar Download Lead</h3>
      <p><strong>Calendar:</strong> ${calendar.title}${calendar.academicYear ? ` (${calendar.academicYear})` : ""}</p>
      <p><strong>Name:</strong> ${cleanName}</p>
      <p><strong>Email:</strong> ${cleanEmail}</p>
      <p><strong>Phone:</strong> ${cleanPhone}</p>
      <p><strong>Class / Program:</strong> ${cleanClass}</p>
    `;

    try {
      await emailService.sendEmail({
        type: "college",
        subject,
        htmlContent,
        replyTo: { email: cleanEmail, name: cleanName },
        templateParams: {
          subject,
          from_name: cleanName,
          from_email: cleanEmail,
          phone: cleanPhone,
          student_class: cleanClass,
          message: `Academic Calendar download requested for ${calendar.title} by ${cleanName} (${cleanClass}, Phone: ${cleanPhone}).`,
        },
      });

      sessionStorage.setItem(UNLOCK_STORAGE_KEY, String(calendar.id));
      setUnlocked(true);
      setStatus({
        submitting: false,
        info: {
          error: false,
          msg: "Thank you! Your Academic Calendar download has started and is now unlocked to view below.",
        },
      });

      await triggerDownload(calendar);
    } catch (error) {
      setStatus({
        submitting: false,
        info: {
          error: true,
          msg: error.message || "Failed to submit details. Please try again.",
        },
      });
    }
  };

  const inlineViewUrl = calendar
    ? cmsService.getAcademicCalendarFileUrl(calendar.id, {
        inline: true,
        division: "college",
      })
    : "";

  const isPdf = calendar?.fileType === "pdf" || calendar?.fileUrl?.toLowerCase().includes(".pdf");

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <AnimatePresence>
        {status.info.msg && (
          <Toast
            message={status.info.msg}
            type={status.info.error ? "error" : "success"}
            onClose={clearStatus}
          />
        )}
      </AnimatePresence>

      {/* ================= HERO BANNER ================= */}
      <section className="bg-[#2E3192] text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#00AEEF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4 relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00AEEF]">
            Saipal College • +2 &amp; Cambridge A-Levels
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Academic Calendar
          </h1>
          <p className="text-slate-200 text-sm sm:text-lg max-w-2xl mx-auto">
            Access key term dates, examination windows, holidays, and college events. Submit your details below to view and download the official Academic Calendar.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-10">
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#2E3192] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500">Loading Academic Calendar…</p>
          </div>
        ) : !calendar ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3 shadow-sm">
            <Calendar size={40} className="mx-auto text-slate-300" />
            <h2 className="text-xl font-bold text-slate-800">
              Academic Calendar Not Yet Published
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              The College Academic Calendar file is currently being updated by our administration. Please check back soon or contact the College office.
            </p>
          </div>
        ) : (
          <>
            {/* ================= CALENDAR CARD + GATED FORM ================= */}
            <div className="grid lg:grid-cols-12 gap-8 items-start">
              {/* Left: Document Overview */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-7 shadow-sm space-y-5"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#2E3192]/10 text-[#2E3192]">
                    {isPdf ? <FileText size={13} /> : <ImageIcon size={13} />}
                    {isPdf ? "PDF Document" : "Image File"}
                  </span>
                  {calendar.academicYear && (
                    <span className="text-xs font-bold text-[#00AEEF]">
                      {calendar.academicYear}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl font-extrabold text-[#2E3192] leading-snug">
                    {calendar.title}
                  </h2>
                  {calendar.description && (
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {calendar.description}
                    </p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-500">File Name:</span>
                    <span className="font-mono text-slate-800 truncate max-w-[180px]">
                      {calendar.fileName || "Academic-Calendar"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-500">Status:</span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-600">
                        <Unlock size={13} /> Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                        <Lock size={13} /> Form Required
                      </span>
                    )}
                  </div>
                </div>

                {unlocked && (
                  <div className="space-y-3 pt-1">
                    <button
                      onClick={() => triggerDownload(calendar)}
                      className="w-full bg-[#00AEEF] hover:bg-[#0096ce] text-white font-bold py-3.5 px-5 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download size={17} /> Download Academic Calendar
                    </button>
                    <a
                      href={inlineViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full border border-slate-200 hover:border-[#2E3192] text-[#2E3192] font-bold py-3 px-5 rounded-xl transition flex items-center justify-center gap-2 text-sm"
                    >
                      <ExternalLink size={15} /> Open in New Tab
                    </a>
                  </div>
                )}
              </motion.div>

              {/* Right: Lead Capture Form OR Unlocked Confirmation */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-7 sm:p-9 shadow-sm"
              >
                {unlocked ? (
                  <div className="text-center py-6 space-y-4">
                    <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                      <CheckCircle2 size={30} />
                    </div>
                    <h3 className="text-2xl font-bold text-[#2E3192]">
                      Academic Calendar Unlocked
                    </h3>
                    <p className="text-sm text-slate-600 max-w-md mx-auto">
                      Your details have been submitted. You can view the Academic Calendar below or click the button to download another copy anytime.
                    </p>
                    <div className="pt-2">
                      <button
                        onClick={() => triggerDownload(calendar)}
                        className="inline-flex items-center gap-2 bg-[#2E3192] hover:bg-[#00AEEF] text-white font-bold px-6 py-3 rounded-xl shadow transition cursor-pointer"
                      >
                        <Download size={16} /> Download File Again
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#00AEEF]">
                        Student Details Required
                      </span>
                      <h3 className="text-2xl font-bold text-[#2E3192]">
                        Enter Your Info to View &amp; Download
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500">
                        Fill out this quick form to unlock and automatically download the Academic Calendar.
                      </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                      <Input
                        label="Full Name *"
                        name="name"
                        type="text"
                        placeholder="Enter your full name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />

                      <div className="grid sm:grid-cols-2 gap-4">
                        <Input
                          label="Email Address *"
                          name="email"
                          type="email"
                          placeholder="you@example.com"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                        <Input
                          label="Phone Number *"
                          name="phone"
                          type="tel"
                          placeholder="e.g. 98XXXXXXXX"
                          value={formData.phone}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold mb-1">
                          Class / Program *
                        </label>
                        <select
                          name="studentClass"
                          value={formData.studentClass}
                          onChange={handleChange}
                          required
                          className="input bg-white"
                        >
                          <option value="">Select Class / Program</option>
                          <option value="Grade 11 (NEB +2)">Grade 11 (NEB +2)</option>
                          <option value="Grade 12 (NEB +2)">Grade 12 (NEB +2)</option>
                          <option value="AS Level (Cambridge A-Levels)">
                            AS Level (Cambridge A-Levels)
                          </option>
                          <option value="A2 Level (Cambridge A-Levels)">
                            A2 Level (Cambridge A-Levels)
                          </option>
                          <option value="Prospective Student / SEE Graduate">
                            Prospective Student / SEE Graduate
                          </option>
                          <option value="Parent / Guardian">Parent / Guardian</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        disabled={status.submitting}
                        className={`w-full bg-[#00AEEF] hover:bg-[#2E3192] text-white font-bold py-3.5 rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer ${
                          status.submitting ? "opacity-50 cursor-not-allowed" : ""
                        }`}
                      >
                        <Download size={17} />
                        {status.submitting
                          ? "Submitting & Preparing Download..."
                          : "Submit & Download Calendar"}
                      </button>
                    </form>
                  </div>
                )}
              </motion.div>
            </div>

            {/* ================= INLINE PREVIEW (ONLY AFTER UNLOCKED) ================= */}
            {unlocked && (
              <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-4"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h3 className="text-xl font-bold text-[#2E3192] flex items-center gap-2">
                    <Calendar size={20} className="text-[#00AEEF]" />
                    {calendar.title} — Preview
                  </h3>
                  <a
                    href={inlineViewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-bold text-[#00AEEF] hover:underline flex items-center gap-1"
                  >
                    Open Full View <ExternalLink size={13} />
                  </a>
                </div>

                {isPdf ? (
                  <iframe
                    src={inlineViewUrl}
                    title={calendar.title}
                    className="w-full h-[650px] rounded-2xl border border-slate-200 bg-slate-50"
                  />
                ) : (
                  <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 flex justify-center">
                    <img
                      src={inlineViewUrl}
                      alt={calendar.title}
                      className="max-w-full max-h-[750px] object-contain"
                    />
                  </div>
                )}
              </motion.section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
