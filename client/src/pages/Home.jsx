import { motion, useInView, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { cmsService, cmsBus } from "../services/cmsService";
import {
  FaGraduationCap,
  FaChalkboardTeacher,
  FaUsers,
  FaAward,
  FaBook,
  FaCoffee,
  FaWifi,
  FaBasketballBall,
  FaLaptop,
  FaFlask,
  FaGlobe,
  FaUniversity,
  FaGlobeAsia,
  FaTimes,
  FaStar,
  FaQuoteLeft,
} from "react-icons/fa";

const COLLEGE_POPUPS = [
  {
    id: "ieee-exhibition-2026",
    src: "/popup-notice.jpg",
    alt: "International Education Excellence Exhibition (IEEE) 2026",
  },
];

export default function Home() {
  const [popupIndex, setPopupIndex] = useState(0);
  const [tourOpen, setTourOpen] = useState(false);
  const [notices, setNotices] = useState([]);
  const [tickers, setTickers] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [testimonials, setTestimonials] = useState([]);

  const currentPopup = popupIndex < COLLEGE_POPUPS.length ? COLLEGE_POPUPS[popupIndex] : null;
  const handleClosePopup = () => {
    setPopupIndex((prev) => prev + 1);
  };

  const loadCmsData = async () => {
    const [n, t, p, tm] = await Promise.all([
      cmsService.getNotices("college"),
      cmsService.getTickers("college"),
      cmsService.getPrograms("college"),
      cmsService.getTestimonials("college"),
    ]);
    setNotices(n); setTickers(t); setPrograms(p); setTestimonials(tm);
  };

  useEffect(() => {
    loadCmsData();
    const handleCmsChange = () => loadCmsData();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
  }, []);

  // Esc key support
  useEffect(() => {
    const close = (e) => {
      if (e.key === "Escape") {
        setTourOpen(false);
        setPopupIndex((prev) => (prev < COLLEGE_POPUPS.length ? prev + 1 : prev));
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  // Disable background scroll when open
  useEffect(() => {
    const hasPopup = popupIndex < COLLEGE_POPUPS.length;
    document.body.style.overflow = (tourOpen || hasPopup) ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [tourOpen, popupIndex]);

  const activeTickerText = tickers.filter(t => t.isActive).map(t => t.text).join(" • ");

  return (
    <main className="overflow-x-hidden">
      {/* ================= HERO SECTION ================= */}
      <section className="relative min-h-[88vh] flex items-center overflow-hidden bg-slate-950">
        {/* Background Video (Existing Virtual Tour Video: auto-playing, muted, looping) */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-slate-950">
          {/* Fallback campus image while video initializes */}
          <img
            src="/hero.jpeg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ containerType: "size" }}
          >
            <iframe
              src="https://www.youtube.com/embed/o267a1-fCjQ?autoplay=1&mute=1&loop=1&playlist=o267a1-fCjQ&controls=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1&fs=0"
              title="Saipal Academy Virtual Tour Background"
              allow="autoplay; encrypted-media; picture-in-picture"
              tabIndex={-1}
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none scale-[1.12]"
              style={{
                border: 0,
                width: "max(100cqw, 177.78cqh)",
                height: "max(100cqh, 56.25cqw)",
              }}
            />
          </div>
          {/* Gradient Overlays for readable text contrast */}
          <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#2E3192]/90 via-[#2E3192]/75 to-[#2E3192]/45" />
          <div className="absolute inset-0 z-[1] bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-black/45" />
        </div>

        {/* Content: 2-column */}
        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-6 py-20 sm:py-28 grid lg:grid-cols-2 gap-16 items-center">

            {/* ── LEFT: Hero Text (School-style) ── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-5 text-left"
            >
              {/* Headline */}
              <h1 className="text-2xl sm:text-3xl lg:text-5xl font-extrabold leading-[1.1] tracking-tight text-white drop-shadow-md">
                Empowering Future Leaders <br className="hidden sm:inline" />
                with{" "}
                <span className="text-[#00AEEF] relative inline-block mt-2">
                  World-Class Education
                  <svg className="absolute w-full h-3 -bottom-1 left-0 text-[#00AEEF]/40" viewBox="0 0 100 10" preserveAspectRatio="none">
                    <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="transparent" />
                  </svg>
                </span>
              </h1>

              {/* Subtext */}
              <p className="text-xs sm:text-base text-white/90 font-medium leading-relaxed max-w-xl drop-shadow-md">
                Saipal Academy offers Cambridge A-Levels, NEB +2, and School programs that prepare students for success both in Nepal and internationally.
              </p>

              {/* Buttons */}
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/college/enquiry"
                  className="bg-[#00AEEF] hover:bg-white hover:text-[#00AEEF] text-white font-bold px-5 py-3 rounded-xl shadow-xl hover:scale-105 transition-all text-xs sm:text-sm group flex items-center gap-2"
                >
                  Inquire Now
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </Link>
                <Link
                  to="/college/programs"
                  className="bg-white/10 border-2 border-white/30 hover:bg-white hover:text-[#2E3192] text-white font-bold px-5 py-3 rounded-xl backdrop-blur-md transition-all text-xs sm:text-sm"
                >
                  Explore Programs
                </Link>
              </div>
            </motion.div>

            {/* ── RIGHT: Academic Programs ── */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="space-y-4"
            >
              <p className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] text-white/60">
                Our Academic Programs
              </p>

              {programs.filter(p => p.division === "college").map((p) => (
                <Link
                  key={p.id}
                  to="/college/programs"
                  className="group flex items-center gap-5 bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl hover:bg-white/20 hover:border-[#00AEEF]/60 transition-all shadow-lg"
                >
                  <div className="w-16 h-16 rounded-xl bg-white flex items-center justify-center shrink-0 overflow-hidden shadow-md">
                    <img src={p.image} alt={p.title} className="w-full h-full object-contain p-1" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`text-[10px] font-bold uppercase tracking-widest ${p.badgeColor || "text-[#00AEEF]"}`}>{p.badge}</span>
                    <h3 className="text-white font-bold text-lg leading-snug group-hover:text-[#00AEEF] transition-colors">
                      {p.title}
                    </h3>
                    <p className="text-white/55 text-sm mt-0.5">{p.description}</p>
                  </div>
                  <span className="text-white/30 group-hover:text-[#00AEEF] group-hover:translate-x-1 transition-all shrink-0 text-xl">→</span>
                </Link>
              ))}
            </motion.div>

          </div>
        </div>
      </section>

      {/* ================= NOTICE TICKER ================= */}
      <motion.section
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="bg-accent text-white overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-6 h-12 flex items-center gap-4">
          <span className="font-bold whitespace-nowrap leading-none">
            📢 Important Notice:
          </span>

          <div className="relative flex-1 overflow-hidden">
            <motion.div
              className="whitespace-nowrap leading-none"
              animate={{ x: ["100%", "-100%"] }}
              transition={{
                repeat: Infinity,
                duration: 18,
                ease: "linear",
              }}
            >
              {activeTickerText || "College Sports Day Announcement • NEB Board Exam Routine Published"}
            </motion.div>
          </div>
        </div>
      </motion.section>

      {/* ================= PRINCIPAL'S MESSAGE ================= */}
      <section className="relative overflow-hidden bg-slate-50 px-6 py-20 sm:py-24">
        {/* Decorative background */}
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative z-10 mx-auto max-w-7xl">
          {/* Section label */}
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-primary sm:text-4xl md:text-5xl">
              Principal’s Message
            </h2>

            <div className="mx-auto mt-5 h-1 w-20 rounded-full bg-accent" />
          </div>

          {/* Principal’s Message Card */}
          <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl lg:grid-cols-5">
            {/* Message (Left side) */}
            <div className="relative p-8 sm:p-10 md:p-12 lg:col-span-3 lg:order-1 lg:p-14">
              <FaQuoteLeft className="mb-6 h-12 w-12 text-accent opacity-20" />

              <p className="mb-6 text-lg font-semibold text-primary">
                Dear Learners, Parents and Guardians,
              </p>

              <div className="space-y-5 text-base leading-8 text-gray-600 sm:text-lg">
                <p>
                  Welcome to <strong className="text-primary">Saipal Academy</strong>,
                  a learning community dedicated to purpose-driven excellence, where
                  every student is encouraged to discover, develop, and realize their
                  full potential.
                </p>

                <p>
                  We believe education extends beyond academic success by nurturing
                  curiosity, integrity, resilience, compassion, and a lifelong love
                  for learning.
                </p>

                <p>
                  Through our{" "}
                  <strong className="text-primary">
                    NEB (+2) Science and Management
                  </strong>{" "}
                  programs and the{" "}
                  <strong className="text-primary">
                    Cambridge International A Level
                  </strong>{" "}
                  curriculum, students develop a strong academic foundation alongside
                  critical thinking, creativity, communication, leadership, and a
                  global perspective.
                </p>

                <p>
                  At Saipal Academy, we are committed to shaping confident,
                  responsible, and empathetic individuals prepared to make meaningful
                  contributions to society. We warmly welcome you to join this journey
                  of growth, discovery, and academic excellence.
                </p>
              </div>

              {/* Signature divider */}
              <div className="mt-10 flex items-center gap-4 border-t border-gray-100 pt-8">
                <div className="h-12 w-1 rounded-full bg-accent" />

                <div>
                  <p className="font-bold text-primary">
                    Purpose. Excellence. Growth.
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Building confident learners for a changing world.
                  </p>
                </div>
              </div>
            </div>

            {/* Image (Right side) */}
            <div className="relative min-h-[420px] overflow-hidden lg:col-span-2 lg:order-2 lg:min-h-full">
              <img
                src="/principal.jpeg"
                alt="Mr. Matrika Prasad Khatiwada, Principal of Saipal Academy"
                className="absolute inset-0 h-full w-full object-cover object-top"
              />

              {/* Image overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/10 to-transparent" />

              {/* Name on image */}
              <div className="absolute bottom-0 left-0 right-0 p-8 text-white">
                <p className="text-2xl font-bold">
                  Mr. Matrika Prasad Khatiwada
                </p>

                <p className="mt-1 font-semibold tracking-wide text-white/80">
                  Principal, Saipal Academy
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= NOTICE BOARD ================= */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-between mb-10"
          >
            <h2 className="text-3xl font-bold text-primary">📌 Notice Board</h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {notices.map((notice, i) => (
              <div
                key={notice.id || i}
                className="bg-gray-50 p-6 rounded-xl shadow-md hover:shadow-lg transition flex flex-col justify-between hover:-translate-y-1.5 duration-200"
              >
                <div>
                  <span
                    className={`inline-block mb-3 text-xs font-semibold text-white px-3 py-1 rounded-full ${notice.color || "bg-primary"}`}
                  >
                    {notice.tag}
                  </span>

                  <h3 className="font-semibold text-lg text-primary mb-2">
                    {notice.title}
                  </h3>
                  {(notice.content || notice.description) && (
                    <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line mb-3">
                      {notice.content || notice.description}
                    </p>
                  )}
                </div>

                <p className="text-sm text-gray-500 pt-3 border-t">
                  Published on {notice.date}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= WHY CHOOSE ================= */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-14"
          >
            Why Choose Saipal Academy?
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.15 },
              },
            }}
            className="grid md:grid-cols-4 gap-10 max-w-6xl mx-auto"
          >
            <FeatureCard
              icon={<FaGraduationCap className="text-accent text-5xl" />}
              title="Global Curriculum"
              description="Cambridge A-Levels & NEB +2 aligned with international standards."
            />
            <FeatureCard
              icon={<FaChalkboardTeacher className="text-accent text-5xl" />}
              title="Experienced Faculty"
              description="Highly qualified teachers committed to student excellence."
            />
            <FeatureCard
              icon={<FaUsers className="text-accent text-5xl" />}
              title="Student-Centered Learning"
              description="Personal attention with focus on holistic development."
            />
            <FeatureCard
              icon={<FaAward className="text-accent text-5xl" />}
              title="Scholarship Programs"
              description="Merit-based scholarships for deserving students."
            />
          </motion.div>
        </div>
      </section>

      {/* ================= PROGRAMS ================= */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-14"
          >
            Our Academic Programs
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.2 },
              },
            }}
            className="grid md:grid-cols-3 gap-10"
          >
            <ProgramCard
              image="/CambridgeLogo.png"
              title="Cambridge A-Levels"
              query="alevels"
              description="Globally recognized curriculum designed to prepare students for leading universities worldwide."
            />
            <ProgramCard
              image="/+2lelvels.jpeg"
              title="NEB +2"
              query="neb"
              description="National Education Board curriculum focused on academic excellence and holistic development."
            />
            <ProgramCard
              image="/school-level.jpeg"
              title="School Level"
              query="school"
              description="Strong academic foundation nurturing curiosity, discipline, and lifelong learning skills."
            />
          </motion.div>
        </div>
      </section>

      {/* ================= STATS ================= */}
      <section className="bg-primary py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold text-white text-center mb-14"
          >
            Saipal Academy at a Glance
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: false, amount: 0.1 }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.2,
                  delayChildren: 0.09,
                },
              },
            }}
            className="grid md:grid-cols-4 gap-10 text-center"
          >
            <motion.img
              src="./1.png"
              alt="Years of Excellence"
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: "easeOut" },
                },
              }}
            />
            <motion.img
              src="./2.png"
              alt="Students Graduated"
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: "easeOut" },
                },
              }}
            />
            <motion.img
              src="./3.png"
              alt="Placement Rate"
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: "easeOut" },
                },
              }}
            />
            <motion.img
              src="./4.png"
              alt="College Faculty"
              variants={{
                hidden: { opacity: 0, y: 20 },
                show: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.6, ease: "easeOut" },
                },
              }}
            />
          </motion.div>
        </div>
      </section>

      {/* ================= FACILITIES ================= */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-14"
          >
            Facilities at Saipal Academy
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.1 }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.1 },
              },
            }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-10"
          >
            <FacilityCard
              icon={<FaBook />}
              title="Library"
              description="Extensive academic resources and reference materials."
            />
            <FacilityCard
              icon={<FaCoffee />}
              title="Cafeteria"
              description="Clean and hygienic food services."
            />
            <FacilityCard
              icon={<FaWifi />}
              title="Wi-Fi Campus"
              description="High-speed internet across campus."
            />
            <FacilityCard
              icon={<FaBasketballBall />}
              title="Sports & Recreation"
              description="Indoor and outdoor sports facilities."
            />
            <FacilityCard
              icon={<FaLaptop />}
              title="Computer Labs"
              description="Modern labs with updated systems."
            />
            <FacilityCard
              icon={<FaFlask />}
              title="Science Laboratories"
              description="Well-equipped physics, chemistry, and biology labs."
            />
            <FacilityCard
              icon={<FaGlobe />}
              title="Educational Tours"
              description="Learning beyond classrooms."
            />
            <FacilityCard
              icon={<FaGraduationCap />}
              title="Career Counseling"
              description="Academic & career guidance services."
            />
            <FacilityCard
              icon={<FaUniversity />}
              title="Auditorium & Event Hall"
              description="Seminars, guest lectures, and cultural programs."
            />
          </motion.div>
        </div>
      </section>

      {/* ================= ACHIEVEMENTS ================= */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl font-bold text-center mb-14"
          >
            Achievements & Recognition
          </motion.h2>

          <motion.div
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: { staggerChildren: 0.2 },
              },
            }}
            className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto"
          >
            <AchievementCard
              icon={<FaUniversity />}
              title="Cambridge A-Level Affiliation"
              description="Officially affiliated with Cambridge Assessment International Education, delivering globally recognized A-Level qualifications."
            />
            <AchievementCard
              icon={<FaAward />}
              title="NEB Accredited Institution"
              description="Recognized by the National Education Board (NEB), ensuring compliance with national academic standards."
            />
            <AchievementCard
              icon={<FaGlobeAsia />}
              title="Global University Placements"
              description="Our graduates have secured placements in top universities across Nepal, Australia, UK, and India."
            />
          </motion.div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      {testimonials.length > 0 && (
        <section className="bg-slate-50 py-20 border-t border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-6 space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#00AEEF]">
                Reviews & Feedback
              </span>
              <h2 className="text-3xl sm:text-4xl font-bold text-[#2E3192]">
                What Our Students & Parents Say
              </h2>
              <p className="text-gray-600 text-sm sm:text-base">
                Discover the impact of Saipal College education through the voices of our community.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
              {testimonials.map((t, idx) => (
                <div
                  key={t.id || idx}
                  className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200/80 flex flex-col justify-between space-y-5 hover:border-[#00AEEF]/50 hover:shadow-md transition"
                >
                  <div className="space-y-3">
                    <div className="flex gap-0.5 text-amber-400">
                      {[...Array(t.rating || 5)].map((_, i) => (
                        <FaStar key={i} size={14} />
                      ))}
                    </div>
                    <p className="text-gray-600 text-sm italic leading-relaxed">
                      "{t.text}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <div className="font-bold text-slate-900 text-sm">{t.name}</div>
                    <div className="text-xs text-[#2E3192] font-semibold mt-0.5">{t.relation}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ================= CTA ================= */}
      <section className="relative overflow-hidden bg-accent py-20">
        {/* Decorative Elements */}
        <div className="absolute left-0 top-0 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/10" />
        <div className="absolute bottom-0 right-0 h-96 w-96 translate-x-1/3 translate-y-1/3 rounded-full bg-primary/10 blur-2xl" />

        <div className="relative z-10 max-w-4xl mx-auto px-6">
          <div className="bg-primary rounded-[2rem] border border-white/10 px-8 py-14 sm:px-12 sm:py-16 text-center shadow-[0_30px_80px_rgba(0,0,0,0.25)]">

            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-accent">
              Admissions Open
            </p>

            <h2 className="text-3xl sm:text-4xl md:text-4xl font-bold text-white leading-tight">
              Ready to Join Saipal Academy?
            </h2>

            <p className="max-w-2xl mx-auto mt-6 mb-10 text-lg text-white/80 leading-8">
              Take the first step toward academic excellence. Begin your journey with
              Saipal Academy and become part of a community committed to learning,
              growth, and success.
            </p>

            <Link
              to="/college/enquiry"
              className="inline-flex items-center justify-center rounded-xl bg-accent px-10 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:brightness-110"
            >
              Inquire Now
            </Link>
          </div>
        </div>
      </section>

      {/* ================= VIRTUAL TOUR BUTTON ================= */}
      <button
        onClick={() => setTourOpen(true)}
        className="fixed bottom-6 right-6 z-40 bg-accent text-white px-6 py-3 rounded-full shadow-lg font-semibold hover:scale-105 transition"
      >
        Click for Virtual Tour
      </button>

      {/* ================= VIRTUAL TOUR MODAL ================= */}

      <AnimatePresence>
        {tourOpen && (
          <motion.div
            onClick={() => setTourOpen(false)} // Close on click outside
            className="fixed left-0 right-0 bottom-0 top-[96px] z-50 bg-black/70 flex items-start justify-center px-4 pt-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="relative bg-black rounded-xl overflow-hidden w-full max-w-4xl aspect-video"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.85, y: 30, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.85, y: 30, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <button
                onClick={() => setTourOpen(false)}
                className="absolute top-3 right-3 z-50 bg-white text-black rounded-full p-2 hover:bg-gray-200"
              >
                <FaTimes />
              </button>

              <iframe
                className="w-full h-full"
                src="https://www.youtube.com/embed/o267a1-fCjQ?autoplay=1&vq=hd1080"
                title="Saipal Academy Virtual Tour"
                frameBorder="0"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              ></iframe>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= NOTICE POPUP MODAL (SEQUENTIAL) ================= */}
      <AnimatePresence mode="wait">
        {currentPopup && (
          <motion.div
            key={currentPopup.id}
            onClick={handleClosePopup}
            className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="relative max-w-[92vw] sm:max-w-md md:max-w-lg lg:max-w-xl max-h-[92vh] flex flex-col items-center"
              onClick={(e) => e.stopPropagation()}
              initial={{ scale: 0.9, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 15 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              {/* Close Button */}
              <button
                onClick={handleClosePopup}
                className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 z-20 bg-white text-slate-800 hover:text-red-600 hover:bg-slate-100 p-2 sm:p-2.5 rounded-full shadow-2xl border border-slate-200 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent hover:scale-110 active:scale-95 cursor-pointer"
                aria-label="Close Notice Popup"
                title="Close"
              >
                <FaTimes className="text-base sm:text-lg" />
              </button>

              {/* Progress pill when multiple popups exist */}
              {COLLEGE_POPUPS.length > 1 && (
                <div className="mb-2.5 flex items-center gap-2">
                  <span className="bg-white/20 backdrop-blur-md text-white text-[11px] sm:text-xs font-semibold px-3 py-1 rounded-full border border-white/25 shadow">
                    Notice {popupIndex + 1} of {COLLEGE_POPUPS.length}
                  </span>
                  {popupIndex < COLLEGE_POPUPS.length - 1 && (
                    <span className="text-white/70 text-[11px] sm:text-xs font-medium hidden sm:inline">
                      (Next notice will follow)
                    </span>
                  )}
                </div>
              )}

              {/* Responsive Image Container */}
              <div className="relative overflow-hidden rounded-2xl shadow-2xl bg-white border border-white/20">
                <img
                  src={currentPopup.src}
                  alt={currentPopup.alt}
                  className="w-auto h-auto max-w-full max-h-[82vh] object-contain rounded-2xl select-none"
                />
              </div>

              {/* Action Button below image */}
              <div className="mt-3 flex items-center gap-3">
                <button
                  onClick={handleClosePopup}
                  className="bg-white/25 hover:bg-white/35 text-white text-xs sm:text-sm px-4 py-1.5 rounded-full backdrop-blur-md font-semibold transition border border-white/30 cursor-pointer shadow-md"
                >
                  {popupIndex < COLLEGE_POPUPS.length - 1
                    ? `Next Notice (${popupIndex + 1}/${COLLEGE_POPUPS.length}) →`
                    : "Close Notice"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

/* ================= REUSABLE COMPONENTS ================= */

function FeatureCard({ icon, title, description }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
      }}
      whileHover={{ scale: 1.05 }}
      className="bg-white p-8 rounded-lg shadow-md text-center"
    >
      <div className="mb-4 flex justify-center">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-700">{description}</p>
    </motion.div>
  );
}

function ProgramCard({ image, query, title, description }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
      }}
      whileHover={{ y: -8 }}
      className="bg-white rounded-xl shadow-md overflow-hidden flex flex-col"
    >
      <div className="h-36 flex items-center justify-center bg-gray-50">
        <img src={image} alt={title} className="h-36 w-auto object-contain" />
      </div>
      <div className="p-8 text-center flex flex-col flex-grow">
        <h3 className="text-2xl font-semibold mb-3 text-primary">{title}</h3>
        <p className="text-gray-700 mb-8 flex-grow">{description}</p>
        <div className="flex gap-4">
          <Link
            to={`/programs#${query}`}
            className="w-full border border-accent text-accent px-5 py-3 rounded-md font-semibold hover:bg-accent hover:text-white transition"
          >
            Learn More
          </Link>
          <Link
            to="/college/enquiry"
            className="w-full bg-accent text-white px-5 py-3 rounded-md font-semibold hover:opacity-90 transition"
          >
            Inquire Now
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function FacilityCard({ icon, title, description }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.9 },
        show: { opacity: 1, scale: 1, transition: { duration: 0.4 } },
      }}
      whileHover={{ scale: 1.05 }}
      className="bg-white p-6 rounded-lg shadow-md text-center"
    >
      <div className="text-accent text-4xl mb-4 flex justify-center">
        {icon}
      </div>
      <h3 className="text-xl font-semibold mb-2 text-primary">{title}</h3>
      <p className="text-gray-700 text-sm">{description}</p>
    </motion.div>
  );
}

function AchievementCard({ icon, title, description }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: -20 },
        show: { opacity: 1, x: 0, transition: { duration: 0.6 } },
      }}
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="bg-gray-50 p-10 rounded-xl shadow-md text-center"
    >
      <div className="text-accent text-5xl mb-6 flex justify-center">
        {icon}
      </div>
      <h3 className="text-2xl font-semibold mb-4 text-primary">{title}</h3>
      <p className="text-gray-700 leading-relaxed">{description}</p>
    </motion.div>
  );
}
