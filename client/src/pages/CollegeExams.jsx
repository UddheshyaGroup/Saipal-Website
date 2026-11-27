import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Calendar,
  FileText,
  Bell,
  Newspaper,
  Download,
  ExternalLink,
  Clock,
  GraduationCap,
} from "lucide-react";
import { cmsService, cmsBus } from "../services/cmsService";

const EXAM_KEYWORDS = ["exam", "examination", "routine", "schedule", "result", "board", "caie", "neb", "terminal", "assessment"];

const isExamRelated = (text = "") => {
  const lower = String(text).toLowerCase();
  return EXAM_KEYWORDS.some((kw) => lower.includes(kw));
};

const TYPE_META = {
  schedule: {
    label: "Exam Schedule",
    badge: "bg-[#2E3192] text-white",
    icon: Calendar,
  },
  notice: {
    label: "Exam Notice",
    badge: "bg-[#00AEEF] text-white",
    icon: Bell,
  },
  news: {
    label: "Exam News",
    badge: "bg-emerald-600 text-white",
    icon: Newspaper,
  },
};

const ANNUAL_EXAM_CYCLES = [
  {
    program: "Cambridge A-Levels",
    cycle: "Term 1, Term 2 & Term 3 Internal Assessments",
    window: "September, January & April",
    boardExam: "CAIE Final Exams: May – June & October – November",
  },
  {
    program: "NEB +2 (Science & Management)",
    cycle: "First, Second & Pre-Board Terminal Exams",
    window: "August, December & March",
    boardExam: "NEB Grade 11 & 12 Board Exams: April – May",
  },
];

export default function CollegeExams() {
  const [exams, setExams] = useState([]);
  const [examNotices, setExamNotices] = useState([]);
  const [examNews, setExamNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // all | schedule | notice | news
  const [programFilter, setProgramFilter] = useState("all");

  useEffect(() => {
    let cancelled = false;
    const fetchExamData = async () => {
      try {
        const [cmsExams, notices, news] = await Promise.all([
          cmsService.getExams("college").catch(() => []),
          cmsService.getNotices("college").catch(() => []),
          cmsService.getNewsPosts("college").catch(() => []),
        ]);
        if (cancelled) return;

        const publishedExams = (cmsExams || []).filter((e) => e.status !== "draft");
        setExams(publishedExams);

        const filteredNotices = (notices || []).filter(
          (n) =>
            n.status !== "draft" &&
            (isExamRelated(n.tag) || isExamRelated(n.title) || isExamRelated(n.content))
        );
        setExamNotices(filteredNotices);

        const filteredNews = (news || []).filter(
          (item) =>
            isExamRelated(item.category) ||
            isExamRelated(item.title) ||
            isExamRelated(item.summary)
        );
        setExamNews(filteredNews);
      } catch (err) {
        console.error("Failed to load exam data:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchExamData();
    const handleCmsChange = () => fetchExamData();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => {
      cancelled = true;
      cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
    };
  }, []);

  const combinedItems = useMemo(() => {
    const fromDedicated = exams.map((e) => ({
      id: `exam-${e.id}`,
      type: e.type || "schedule",
      title: e.title,
      program: e.program || "All College",
      examDate: e.examDate || "",
      date: e.publishedDate || (e.createdAt ? new Date(e.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : ""),
      description: e.description || "",
      attachment: e.attachment ? cmsService.getExamAttachmentUrl(e.id, { inline: true }) : "",
      attachmentName: e.attachmentName || "Download Attachment",
      link: null,
    }));

    const fromNotices = examNotices.map((n) => ({
      id: `notice-${n.id}`,
      type: "notice",
      title: n.title,
      program: "All College",
      examDate: "",
      date: n.date || "",
      description: n.content || n.description || "",
      attachment: n.attachment || "",
      attachmentName: "Download Notice Attachment",
      link: null,
    }));

    const fromNews = examNews.map((item) => ({
      id: `news-${item.id}`,
      type: "news",
      title: item.title,
      program: "All College",
      examDate: "",
      date: item.date || "",
      description: item.summary || "",
      attachment: "",
      attachmentName: "",
      link: `/college/news/${item.id}`,
    }));

    return [...fromDedicated, ...fromNotices, ...fromNews];
  }, [exams, examNotices, examNews]);

  const filteredItems = useMemo(() => {
    return combinedItems.filter((item) => {
      const matchesTab = activeTab === "all" || item.type === activeTab;
      const matchesProgram =
        programFilter === "all" ||
        (item.program || "").toLowerCase().includes(programFilter.toLowerCase()) ||
        item.program === "All College";
      return matchesTab && matchesProgram;
    });
  }, [combinedItems, activeTab, programFilter]);

  const counts = useMemo(
    () => ({
      all: combinedItems.length,
      schedule: combinedItems.filter((i) => i.type === "schedule").length,
      notice: combinedItems.filter((i) => i.type === "notice").length,
      news: combinedItems.filter((i) => i.type === "news").length,
    }),
    [combinedItems]
  );

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* ================= HERO BANNER ================= */}
      <section className="bg-[#2E3192] text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#00AEEF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4 relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00AEEF]">
            Saipal College • Examination Desk
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Examinations, Schedules &amp; Notices
          </h1>
          <p className="text-slate-200 text-sm sm:text-lg max-w-2xl mx-auto">
            Official exam routines, examination notices, and exam-related news for Cambridge A-Levels and NEB +2 students.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-3">
            <Link
              to="/college/academic-calendar"
              className="inline-flex items-center gap-2 bg-[#00AEEF] hover:bg-white hover:text-[#2E3192] text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition shadow-md"
            >
              <Calendar size={15} /> View Academic Calendar
            </Link>
            <Link
              to="/college/enquiry"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition"
            >
              Inquire Now
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-12">
        {/* ================= FILTER BAR ================= */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "all", label: `All Updates (${counts.all})` },
              { id: "schedule", label: `Exam Schedules (${counts.schedule})` },
              { id: "notice", label: `Exam Notices (${counts.notice})` },
              { id: "news", label: `Exam News (${counts.news})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-[#2E3192] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Program:</span>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00AEEF]"
            >
              <option value="all">All Programs</option>
              <option value="A-Levels">Cambridge A-Levels</option>
              <option value="NEB +2">NEB +2</option>
            </select>
          </div>
        </div>

        {/* ================= EXAM UPDATES GRID ================= */}
        {loading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-10 h-10 border-4 border-[#2E3192] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-500">Loading exam updates…</p>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2 shadow-sm">
            <FileText size={36} className="mx-auto text-slate-300" />
            <h3 className="text-lg font-bold text-slate-800">No Exam Updates Found</h3>
            <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
              There are currently no published items in this category. Check back soon or contact the College Examination Office.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item, idx) => {
              const meta = TYPE_META[item.type] || TYPE_META.notice;
              const Icon = meta.icon;
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-[#00AEEF]/50 transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full ${meta.badge}`}>
                        <Icon size={12} />
                        {meta.label}
                      </span>
                      {item.program && item.program !== "All College" && (
                        <span className="text-[11px] font-semibold text-[#2E3192] bg-indigo-50 px-2.5 py-0.5 rounded-full">
                          {item.program}
                        </span>
                      )}
                    </div>

                    <h2 className="text-lg font-bold text-slate-900 leading-snug">
                      {item.title}
                    </h2>

                    {item.examDate && (
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#00AEEF]">
                        <Clock size={13} />
                        <span>Exam Window: {item.examDate}</span>
                      </div>
                    )}

                    {item.description && (
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                        {item.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-400 font-medium">
                      {item.date ? `Published ${item.date}` : "Official Exam Update"}
                    </span>

                    {item.attachment && (
                      <a
                        href={item.attachment}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2E3192] hover:text-[#00AEEF] transition"
                      >
                        <Download size={13} /> Routine / File
                      </a>
                    )}

                    {item.link && (
                      <Link
                        to={item.link}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#00AEEF] hover:underline"
                      >
                        Read More <ExternalLink size={12} />
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ================= ANNUAL EXAMINATION WINDOWS REFERENCE ================= */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#00AEEF]">
                Academic Assessment Overview
              </span>
              <h2 className="text-2xl font-bold text-[#2E3192] flex items-center gap-2 mt-1">
                <GraduationCap size={24} className="text-[#00AEEF]" />
                Annual Examination Schedule Structure
              </h2>
            </div>
            <Link
              to="/college/academic-calendar"
              className="text-xs font-bold text-[#00AEEF] hover:underline"
            >
              Download Full Academic Calendar →
            </Link>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {ANNUAL_EXAM_CYCLES.map((row) => (
              <div
                key={row.program}
                className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2"
              >
                <h3 className="font-bold text-lg text-[#2E3192]">{row.program}</h3>
                <p className="text-xs sm:text-sm text-slate-700">
                  <span className="font-semibold">Internal Terms:</span> {row.cycle} ({row.window})
                </p>
                <p className="text-xs sm:text-sm text-[#00AEEF] font-semibold">
                  {row.boardExam}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
