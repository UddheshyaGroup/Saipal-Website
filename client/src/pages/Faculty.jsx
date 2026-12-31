import { useState, useEffect, useMemo } from "react";
import { User, GraduationCap, BookOpen, Search } from "lucide-react";
import { cmsService, cmsBus } from "../services/cmsService";

// Local portraits from client/public/college_faculty/
// Naming convention: Firstname-Middle-Lastname_Subject.webp
const COLLEGE_FACULTY_DIRECTORY = [
  {
    id: "cf-amol-rajlawat",
    name: "Amol Rajlawat",
    role: "Lecturer — TM",
    department: "TM",
    qualification: "Travel & Tourism Management Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Amol-Rajlawat_TM.webp",
  },
  {
    id: "cf-arjun-thapa-magar",
    name: "Arjun Thapa Magar",
    role: "Lecturer — English",
    department: "English",
    qualification: "M.A. English",
    experience: "College Faculty",
    image: "/college_faculty/Arjun-Thapa-Magar_English.webp",
  },
  {
    id: "cf-bhagwati-neupane",
    name: "Bhagwati Neupane",
    role: "Lecturer — Nepali",
    department: "Nepali",
    qualification: "M.A. Nepali",
    experience: "College Faculty",
    image: "/college_faculty/Bhagwati-Neupane_Nepali.webp",
  },
  {
    id: "cf-khagendra-lamsal",
    name: "Khagendra Lamsal",
    role: "Lecturer — Social Studies",
    department: "Social Studies",
    qualification: "Social Studies Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Khagendra-Lamsal_Social Studies.webp",
  },
  {
    id: "cf-prakash-mani-lamsal",
    name: "Prakash Mani Lamsal",
    role: "Lecturer — Nepali",
    department: "Nepali",
    qualification: "Nepali Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Prakash-Mani-Lamsal_Nepali.webp",
  },
  {
    id: "cf-pratik-malla",
    name: "Pratik Malla",
    role: "Lecturer — Hotel Management",
    department: "HM",
    qualification: "Hotel Management Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Pratik-Malla_HM.webp",
  },
  {
    id: "cf-prem-bahadur-budha",
    name: "Prem Bahadur Budha",
    role: "Lecturer — Computer Science",
    department: "Computer",
    qualification: "Computer Science Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Prem-Bahadur-Budha_Computer.webp",
  },
  {
    id: "cf-puspa-magar",
    name: "Puspa Magar",
    role: "Lecturer — Business Studies",
    department: "Business Studies",
    qualification: "Business Studies Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Puspa-Magar_Business Studies.webp",
  },
  {
    id: "cf-ram-hari-bohara",
    name: "Ram Hari Bohara",
    role: "Lecturer — Accounts",
    department: "Accounts",
    qualification: "Accounting Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Ram-Hari-Bohara_Accounts.webp",
  },
  {
    id: "cf-siddaraj-joshi",
    name: "Siddaraj Joshi",
    role: "Lecturer — Economics",
    department: "Economics",
    qualification: "Economics Faculty",
    experience: "College Faculty",
    image: "/college_faculty/Siddaraj-Joshi_Economics.webp",
  },
];

const normalizeName = (name = "") =>
  String(name)
    .toLowerCase()
    .replace(/^(mr\.?|ms\.?|mrs\.?|dr\.?|er\.?|prof\.?)\s+/i, "")
    .replace(/[^a-z0-9]/g, "");

function FacultyCard({ member }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-[#00AEEF]/40 transition-all duration-300 overflow-hidden flex flex-col">
      {/* Portrait Container */}
      <div className="relative aspect-[4/4] bg-gradient-to-b from-slate-100 to-slate-200/70 overflow-hidden">
        {member.image && !imgError ? (
          <img
            src={encodeURI(member.image)}
            alt={member.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-100">
            <User size={56} className="text-slate-300" />
          </div>
        )}

        {/* Subtle bottom gradient for polish */}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-slate-900/25 to-transparent pointer-events-none" />

        {member.department && (
          <span className="absolute top-3 left-3 bg-[#2E3192]/90 backdrop-blur-xs text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
            {member.department}
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between text-center space-y-3">
        <div className="space-y-1">
          <h3 className="text-lg font-bold text-[#2E3192] leading-snug group-hover:text-[#00AEEF] transition-colors">
            {member.name}
          </h3>
          <p className="text-xs font-bold uppercase tracking-wide text-[#00AEEF]">
            {member.role}
          </p>
          {member.qualification && (
            <p className="text-xs text-slate-500 pt-0.5 leading-relaxed">
              {member.qualification}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-center gap-1.5 text-[11px] font-medium text-slate-400">
          <GraduationCap size={13} className="text-[#00AEEF]" />
          <span>{member.experience || "Senior Faculty"}</span>
        </div>
      </div>
    </div>
  );
}

export default function Faculty() {
  const [cmsFaculty, setCmsFaculty] = useState([]);
  const [selectedDept, setSelectedDept] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadFaculty = async () => {
      try {
        const list = await cmsService.getFaculty("college");
        if (!cancelled) setCmsFaculty(list || []);
      } catch (err) {
        console.error("Failed to load college faculty:", err);
      }
    };
    loadFaculty();
    const handleCmsChange = () => loadFaculty();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => {
      cancelled = true;
      cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
    };
  }, []);

  const mergedFaculty = useMemo(() => {
    const localByName = new Map(
      COLLEGE_FACULTY_DIRECTORY.map((item) => [normalizeName(item.name), item])
    );
    const seenNames = new Set();

    // 1. Start with all 10 local college_faculty portraits, enriched with any matching CMS metadata
    const cmsByName = new Map(
      cmsFaculty.map((m) => [normalizeName(m.name), m])
    );

    const primaryList = COLLEGE_FACULTY_DIRECTORY.map((local) => {
      const key = normalizeName(local.name);
      seenNames.add(key);
      const cmsMatch = cmsByName.get(key);
      if (!cmsMatch) return local;

      const hasCustomCloudinaryImage =
        cmsMatch.image && cmsMatch.image.includes("res.cloudinary.com");

      return {
        ...local,
        ...cmsMatch,
        id: cmsMatch.id || local.id,
        department: local.department || cmsMatch.department,
        image: hasCustomCloudinaryImage ? cmsMatch.image : local.image,
      };
    });

    // 2. Append any additional CMS college faculty members not in the local directory
    const extraCms = cmsFaculty
      .filter((m) => !seenNames.has(normalizeName(m.name)))
      .map((m) => {
        const match = localByName.get(normalizeName(m.name));
        return match ? { ...m, image: match.image } : m;
      });

    return [...primaryList, ...extraCms];
  }, [cmsFaculty]);

  const departments = useMemo(() => {
    const unique = new Set(
      mergedFaculty.map((m) => m.department).filter(Boolean)
    );
    return ["All", ...Array.from(unique)];
  }, [mergedFaculty]);

  const filteredFaculty = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mergedFaculty.filter((m) => {
      const matchesDept =
        selectedDept === "All" || m.department === selectedDept;
      const matchesSearch =
        !q ||
        (m.name || "").toLowerCase().includes(q) ||
        (m.role || "").toLowerCase().includes(q) ||
        (m.department || "").toLowerCase().includes(q) ||
        (m.qualification || "").toLowerCase().includes(q);
      return matchesDept && matchesSearch;
    });
  }, [mergedFaculty, selectedDept, searchQuery]);

  return (
    <main className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* ================= HERO BANNER ================= */}
      <section className="bg-[#2E3192] text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#00AEEF]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="max-w-6xl mx-auto px-6 text-center space-y-4 relative z-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#00AEEF]">
            A-Levels &amp; NEB +2 Lecturers
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            College Faculty &amp; Mentors
          </h1>
          <p className="text-slate-200 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Meet our distinguished lecturers and subject specialists who guide Cambridge A-Levels and NEB +2 students toward academic excellence.
          </p>
        </div>
      </section>

      {/* ================= DIRECTORY CONTROLS & GRID ================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 mr-1">
              <BookOpen size={14} className="text-[#00AEEF]" />
              Subject:
            </span>
            {departments.map((dept) => (
              <button
                key={dept}
                type="button"
                onClick={() => setSelectedDept(dept)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  selectedDept === dept
                    ? "bg-[#2E3192] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {dept}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-64 shrink-0">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search faculty or subject..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white transition"
            />
          </div>
        </div>

        {/* Faculty Grid */}
        {filteredFaculty.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
            <User size={36} className="mx-auto text-slate-300" />
            <h3 className="text-base font-bold text-slate-800">
              No matching faculty members
            </h3>
            <p className="text-xs text-slate-500">
              Try clearing your search or selecting &ldquo;All&rdquo; subjects.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredFaculty.map((member, i) => (
              <FacultyCard key={member.id || i} member={member} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
