import React, { useState, useEffect, useRef } from "react";
import { cmsService, cmsBus } from "../../../services/cmsService";
import {
  Calendar,
  Upload,
  Link2,
  FileText,
  Image as ImageIcon,
  Trash2,
  RefreshCw,
  CheckCircle2,
  Download,
  ExternalLink,
  Plus,
  X,
} from "lucide-react";

const MAX_FILE_SIZE_MB = 15;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export default function AcademicCalendarManager({ division = "college" }) {
  const [calendars, setCalendars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [fileMode, setFileMode] = useState("upload"); // "upload" | "url"
  const [selectedFile, setSelectedFile] = useState(null);
  const [fileError, setFileError] = useState("");
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "College Academic Calendar",
    academicYear: "2026 – 2027",
    description: "",
    fileUrl: "",
    fileName: "",
    isActive: true,
  });

  useEffect(() => {
    let cancelled = false;
    const fetchCalendars = async () => {
      try {
        const list = await cmsService.getAcademicCalendars(division);
        if (!cancelled) setCalendars(list);
      } catch (err) {
        console.error("Failed to load academic calendars:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchCalendars();
    const handleCmsChange = () => fetchCalendars();
    cmsBus.addEventListener("cms-data-changed", handleCmsChange);
    return () => {
      cancelled = true;
      cmsBus.removeEventListener("cms-data-changed", handleCmsChange);
    };
  }, [division]);

  const resetFileState = () => {
    setSelectedFile(null);
    setFileError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openModal = (item = null) => {
    setSaveError("");
    resetFileState();
    if (item) {
      setEditingItem(item);
      setForm({
        title: item.title || "College Academic Calendar",
        academicYear: item.academicYear || "",
        description: item.description || "",
        fileUrl: item.fileUrl || "",
        fileName: item.fileName || "",
        isActive: item.isActive ?? true,
      });
      setFileMode("upload");
    } else {
      setEditingItem(null);
      setForm({
        title: "College Academic Calendar",
        academicYear: "2026 – 2027",
        description: "",
        fileUrl: "",
        fileName: "",
        isActive: true,
      });
      setFileMode("upload");
    }
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileError("");

    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    const isImage = file.type.startsWith("image/");
    if (!isPdf && !isImage) {
      setFileError("Only PDF or image files (JPG, PNG, WEBP, GIF) are supported.");
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(
        `File too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Max ${MAX_FILE_SIZE_MB} MB.`
      );
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSaveError("");

    try {
      if (fileMode === "upload" && selectedFile) {
        await cmsService.saveAcademicCalendarWithFile(
          { ...form, id: editingItem?.id, division },
          selectedFile,
          division
        );
      } else if (fileMode === "upload" && editingItem && !selectedFile) {
        // Updating metadata only (keeping existing fileUrl)
        await cmsService.saveAcademicCalendar(
          { ...form, id: editingItem.id, division },
          division
        );
      } else if (fileMode === "url" && form.fileUrl.trim()) {
        await cmsService.saveAcademicCalendar(
          { ...form, id: editingItem?.id, division },
          division
        );
      } else {
        setSaveError("Please select a PDF/image file or provide a valid file URL.");
        setSaving(false);
        return;
      }

      setIsModalOpen(false);
      resetFileState();
    } catch (err) {
      setSaveError(err.message || "Failed to save Academic Calendar.");
    } finally {
      setSaving(false);
    }
  };

  const handleSetActive = async (item) => {
    try {
      await cmsService.saveAcademicCalendar(
        { ...item, isActive: true, division },
        division
      );
    } catch (err) {
      alert("Failed to activate calendar: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this Academic Calendar file?")) return;
    try {
      await cmsService.deleteAcademicCalendar(id);
    } catch (err) {
      alert("Delete failed: " + err.message);
    }
  };

  const activeCalendar = calendars.find((c) => c.isActive) || calendars[0] || null;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-[#2E3192]" /> Academic Calendar Management
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Upload, replace, or manage the PDF/image file served on the public College Academic Calendar page.
          </p>
        </div>

        <button
          onClick={() => openModal(null)}
          className="bg-[#2E3192] hover:bg-[#252880] text-white px-5 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-md cursor-pointer"
        >
          <Plus size={16} /> Upload New Calendar
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-400">Loading…</div>
      ) : !activeCalendar ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <Calendar size={40} className="mx-auto text-slate-300" />
          <h3 className="font-bold text-slate-700 dark:text-slate-200">
            No Academic Calendar Uploaded Yet
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Upload a PDF or image file so students can view and download it on the College Academic Calendar page after submitting their details.
          </p>
          <button
            onClick={() => openModal(null)}
            className="inline-flex items-center gap-2 bg-[#00AEEF] text-white px-5 py-2.5 rounded-xl text-xs font-bold shadow cursor-pointer"
          >
            <Upload size={14} /> Upload Academic Calendar
          </button>
        </div>
      ) : (
        <>
          {/* Current Active Calendar Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border-2 border-[#2E3192]/20 p-6 shadow-sm space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 size={12} /> Active Public File
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    {activeCalendar.fileType === "pdf" ? (
                      <FileText size={12} />
                    ) : (
                      <ImageIcon size={12} />
                    )}
                    {activeCalendar.fileType?.toUpperCase() || "FILE"}
                  </span>
                  {activeCalendar.academicYear && (
                    <span className="text-xs font-bold text-[#00AEEF]">
                      {activeCalendar.academicYear}
                    </span>
                  )}
                </div>

                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeCalendar.title}
                </h2>
                {activeCalendar.description && (
                  <p className="text-xs text-slate-500">{activeCalendar.description}</p>
                )}
                <p className="text-[11px] text-slate-400 font-mono">
                  File: {activeCalendar.fileName || "Academic-Calendar"}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 shrink-0">
                <a
                  href={cmsService.getAcademicCalendarFileUrl(activeCalendar.id, {
                    inline: true,
                    division,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <ExternalLink size={14} /> Preview
                </a>
                <a
                  href={cmsService.getAcademicCalendarFileUrl(activeCalendar.id, {
                    inline: false,
                    division,
                  })}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1.5 transition"
                >
                  <Download size={14} /> Download
                </a>
                <button
                  onClick={() => openModal(activeCalendar)}
                  className="px-4 py-2 rounded-xl bg-[#00AEEF] hover:bg-[#0096ce] text-white text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <RefreshCw size={14} /> Replace / Edit
                </button>
              </div>
            </div>
          </div>

          {/* All Uploaded Calendars List */}
          {calendars.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                Uploaded Calendar Files ({calendars.length})
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 border rounded-xl overflow-hidden">
                {calendars.map((cal) => (
                  <div
                    key={cal.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {cal.title}
                        </span>
                        {cal.academicYear && (
                          <span className="text-xs text-[#00AEEF] font-semibold">
                            ({cal.academicYear})
                          </span>
                        )}
                        {cal.isActive ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                            Archived
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 font-mono">
                        {cal.fileName} • {cal.fileType?.toUpperCase()}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!cal.isActive && (
                        <button
                          onClick={() => handleSetActive(cal)}
                          className="px-3 py-1.5 rounded-lg bg-[#2E3192] text-white text-xs font-bold hover:opacity-90 cursor-pointer"
                        >
                          Set Active
                        </button>
                      )}
                      <button
                        onClick={() => openModal(cal)}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer"
                        title="Replace or Edit"
                      >
                        <RefreshCw size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(cal.id)}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Upload / Replace Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? "Replace / Edit Academic Calendar" : "Upload Academic Calendar"}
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">Title *</label>
                  <input
                    type="text"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="input"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold uppercase text-slate-500">
                    Academic Year
                  </label>
                  <input
                    type="text"
                    value={form.academicYear}
                    onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                    placeholder="e.g. 2026 – 2027"
                    className="input"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase text-slate-500">
                  Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the academic calendar..."
                  className="input py-2"
                />
              </div>

              {/* File Upload or URL */}
              <div>
                <label className="text-xs font-bold uppercase text-slate-500 block mb-2">
                  Calendar File (PDF or Image) {editingItem ? "(Optional if keeping current file)" : "*"}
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
                      className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center cursor-pointer hover:border-[#2E3192] transition"
                    >
                      {selectedFile ? (
                        <div className="space-y-1">
                          <p className="text-xs font-bold text-[#2E3192]">
                            {selectedFile.name}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            {(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Click to change
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Upload size={22} className="mx-auto text-slate-400" />
                          <p className="text-xs font-semibold text-slate-600">
                            {editingItem
                              ? "Click to upload replacement PDF or image"
                              : "Click to upload PDF or image"}
                          </p>
                          <p className="text-[10px] text-slate-400">
                            PDF, JPG, PNG, WEBP • Max {MAX_FILE_SIZE_MB} MB
                          </p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf,image/jpeg,image/png,image/gif,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    {fileError && (
                      <p className="text-xs text-rose-600 bg-rose-50 rounded-lg px-3 py-2 mt-2">
                        {fileError}
                      </p>
                    )}
                  </>
                ) : (
                  <input
                    type="url"
                    value={form.fileUrl}
                    onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                    placeholder="https://example.com/academic-calendar.pdf"
                    className="input"
                    required={fileMode === "url"}
                  />
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="calActive"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#2E3192]"
                />
                <label htmlFor="calActive" className="text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                  Set as active public Academic Calendar
                </label>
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
                  disabled={saving || !!fileError}
                  className="px-5 py-2 bg-[#2E3192] text-white rounded-xl text-xs font-bold disabled:opacity-50"
                >
                  {saving ? "Uploading…" : editingItem ? "Save Changes" : "Upload & Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
