import React, { useState, useEffect, useRef } from "react";
import { cmsService, cmsBus } from "../../../services/cmsService";
import {
  Plus,
  Edit,
  Trash2,
  ClipboardList,
  Calendar,
  Bell,
  Newspaper,
  Upload,
  Link2,
  FileText,
  X,
  ExternalLink,
} from "lucide-react";

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const TYPE_OPTIONS = [
  { value: "schedule", label: "Exam Schedule" },
  { value: "notice", label: "Exam Notice" },
  { value: "news", label: "Exam News" },
];

const PROGRAM_OPTIONS = [
  "All College",
  "Cambridge A-Levels",
  "NEB +2",
  "NEB +2 Science",
  "NEB +2 Management",
];

export default function ExamManager({ division = "college" }) {
  const [exams, setExams] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [fileMode, setFileMode] = useState("upload"); // "upload" | "url"
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [fileSizeError, setFileSizeError] = useState("");
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    type: "schedule",
    program: "All College",
    examDate: "",
    publishedDate: "",
    description: "",
    attachment: "",
    status: "published",
  });

  useEffect(() => {
    let cancelled = false;
    const fetchExams = async () => {
      try {
        const data = await cmsService.getExams(division);
        if (!cancelled) setExams(data);
      } catch (err) {
        console.error("Failed to load exams:", err);
      }
    };
    fetchExams();
    const handleCmsChange = () => fetchExams();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => {
      cancelled = true;
      cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
    };
  }, [division]);

  const resetFileState = () => {
    setAttachmentFile(null);
    setFileSizeError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleOpenModal = (item = null) => {
    setSaveError("");
    resetFileState();
    if (item) {
      setEditingExam(item);
      setForm({
        title: item.title || "",
        type: item.type || "schedule",
        program: item.program || "All College",
        examDate: item.examDate || "",
        publishedDate:
          item.publishedDate ||
          new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        description: item.description || "",
        attachment: item.attachment || "",
        status: item.status || "published",
      });
      setFileMode(item.attachment ? "url" : "upload");
    } else {
      setEditingExam(null);
      setForm({
        title: "",
        type: "schedule",
        program: "All College",
        examDate: "",
        publishedDate: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        description: "",
        attachment: "",
        status: "published",
      });
      setFileMode("upload");
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileSizeError("");
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileSizeError(
        `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max ${MAX_FILE_SIZE_MB} MB.`
      );
      setAttachmentFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }
    setAttachmentFile(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");
    try {
      const payload = { id: editingExam?.id, ...form, division };
      if (fileMode === "upload" && attachmentFile) {
        await cmsService.saveExamWithFile(payload, attachmentFile, division);
      } else {
        await cmsService.saveExam(payload, division);
      }
      setIsModalOpen(false);
      resetFileState();
    } catch (err) {
      setSaveError(err.message || "Failed to save exam update.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this exam entry?")) return;
    try {
      await cmsService.deleteExam(id);
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const getTypeBadge = (type) => {
    if (type === "schedule") return { label: "Schedule", cls: "bg-[#2E3192] text-white", Icon: Calendar };
    if (type === "news") return { label: "Exam News", cls: "bg-emerald-600 text-white", Icon: Newspaper };
    return { label: "Exam Notice", cls: "bg-[#00AEEF] text-white", Icon: Bell };
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <ClipboardList className="text-[#2E3192]" /> College Exams &amp; Schedules
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Publish exam schedules, examination notices, routines (PDF/image), and exam news for the public Exam page.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="bg-[#2E3192] hover:bg-[#252880] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md cursor-pointer"
        >
          <Plus size={16} /> Add Exam Update
        </button>
      </div>

      {/* Grid */}
      {exams.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-400">
          <ClipboardList size={36} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-slate-500">No exam updates yet</p>
          <p className="text-xs mt-1">
            Click &ldquo;Add Exam Update&rdquo; to post exam schedules, routines, notices, or news.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exams.map((item) => {
            const { label, cls, Icon } = getTypeBadge(item.type);
            return (
              <div
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase px-2.5 py-1 rounded-full ${cls}`}>
                      <Icon size={11} /> {label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {item.program}
                    </span>
                  </div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-base leading-snug">
                    {item.title}
                  </h3>
                  {item.examDate && (
                    <p className="text-xs font-semibold text-[#00AEEF]">
                      Exam Date: {item.examDate}
                    </p>
                  )}
                  {item.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3">
                      {item.description}
                    </p>
                  )}
                  {item.attachment && (
                    <a
                      href={cmsService.getExamAttachmentUrl(item.id, { inline: true })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#2E3192] hover:underline pt-1"
                    >
                      <FileText size={13} /> View Attached Routine <ExternalLink size={11} />
                    </a>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{item.publishedDate}</span>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleOpenModal(item)}
                      className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-200 cursor-pointer"
                    >
                      <Edit size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-100 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingExam ? "Edit Exam Update" : "Add Exam Update"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  resetFileState();
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="text-xs font-bold uppercase text-slate-500">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. NEB Grade 12 Board Exam Routine 2083"
                  className="input"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Category</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="input bg-white"
                  >
                    {TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Program</label>
                  <select
                    value={form.program}
                    onChange={(e) => setForm({ ...form, program: e.target.value })}
                    className="input bg-white"
                  >
                    {PROGRAM_OPTIONS.map((prog) => (
                      <option key={prog} value={prog}>
                        {prog}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Exam Date / Window
                  </label>
                  <input
                    type="text"
                    value={form.examDate}
                    onChange={(e) => setForm({ ...form, examDate: e.target.value })}
                    placeholder="e.g. May 4 – May 20, 2026"
                    className="input"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Published Date
                  </label>
                  <input
                    type="text"
                    value={form.publishedDate}
                    onChange={(e) => setForm({ ...form, publishedDate: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500">
                  Details / Description
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Include timings, instructions, or exam news details..."
                  className="input py-2"
                />
              </div>

              {/* Optional Attachment */}
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-2">
                  Routine / Notice File (Optional — PDF or Image)
                </label>
                <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 mb-3">
                  <button
                    type="button"
                    onClick={() => setFileMode("upload")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition ${
                      fileMode === "upload"
                        ? "bg-[#2E3192] text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Upload size={13} /> Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFileMode("url");
                      resetFileState();
                    }}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition ${
                      fileMode === "url"
                        ? "bg-[#2E3192] text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <Link2 size={13} /> External URL
                  </button>
                </div>

                {fileMode === "upload" ? (
                  <>
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-300 rounded-xl p-4 text-center cursor-pointer hover:border-[#2E3192] transition"
                    >
                      {attachmentFile ? (
                        <p className="text-xs font-semibold text-[#2E3192]">
                          Selected: {attachmentFile.name} (
                          {(attachmentFile.size / 1024 / 1024).toFixed(2)} MB)
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500">
                          Click to upload PDF or image (Max {MAX_FILE_SIZE_MB} MB)
                        </p>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf,image/jpeg,image/png,image/gif,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    {fileSizeError && (
                      <p className="text-xs text-rose-600 bg-rose-50 rounded-lg px-3 py-2 mt-2">
                        {fileSizeError}
                      </p>
                    )}
                  </>
                ) : (
                  <input
                    type="text"
                    value={form.attachment}
                    onChange={(e) => setForm({ ...form, attachment: e.target.value })}
                    placeholder="https://..."
                    className="input"
                  />
                )}
              </div>

              {saveError && (
                <p className="text-xs text-rose-600 bg-rose-50 rounded-lg px-3 py-2">
                  {saveError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    resetFileState();
                  }}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || (fileMode === "upload" && !!fileSizeError)}
                  className="px-5 py-2 bg-[#2E3192] text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save Exam Update"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
