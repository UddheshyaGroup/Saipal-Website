import Notice from '../models/Notice.js';
import Ticker from '../models/Ticker.js';
import Blog from '../models/Blog.js';
import Faculty from '../models/Faculty.js';
import Program from '../models/Program.js';
import Scholarship from '../models/Scholarship.js';
import Testimonial from '../models/Testimonial.js';
import GalleryAlbum from '../models/GalleryAlbum.js';
import SiteSettings from '../models/SiteSettings.js';
import Exam from '../models/Exam.js';
import AcademicCalendar from '../models/AcademicCalendar.js';
import { cloudinary, destroyCloudinaryAsset } from '../config/cloudinary.js';

// --- Helper to parse division filter ---
const getDivisionQuery = (req) => {
  const { division } = req.query;
  if (!division || division === 'all') return {};
  return { division };
};

// ==========================================
// 1. NOTICE CONTROLLERS
// ==========================================
export const getNotices = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const notices = await Notice.find(query).sort({ createdAt: -1 });
    res.json(notices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createNotice = async (req, res) => {
  try {
    const noticeData = { ...req.body };
    if (req.file) {
      noticeData.attachment = req.file.path;
    }
    const notice = new Notice(noticeData);
    const saved = await notice.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const noticeData = { ...req.body };

    if (req.file) {
      // A new file was uploaded — delete the old attachment from Cloudinary
      const existing = await Notice.findById(id);
      if (existing?.attachment) {
        const isRaw = existing.attachment.includes('/raw/');
        await destroyCloudinaryAsset(existing.attachment, isRaw ? 'raw' : 'image');
      }
      noticeData.attachment = req.file.path;
    }

    const updated = await Notice.findByIdAndUpdate(id, noticeData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Notice not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteNotice = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Notice.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Notice not found' });

    // Clean up attachment from Cloudinary
    if (deleted.attachment) {
      const isRaw = deleted.attachment.includes('/raw/');
      await destroyCloudinaryAsset(deleted.attachment, isRaw ? 'raw' : 'image');
    }

    res.json({ message: 'Notice deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 2. TICKER CONTROLLERS
// ==========================================
export const getTickers = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const tickers = await Ticker.find(query).sort({ createdAt: -1 });
    res.json(tickers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTicker = async (req, res) => {
  try {
    const ticker = new Ticker(req.body);
    const saved = await ticker.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTicker = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Ticker.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Ticker not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTicker = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Ticker.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Ticker not found' });
    res.json({ message: 'Ticker deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 3. BLOG CONTROLLERS
// ==========================================
export const getBlogs = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const blogs = await Blog.find(query).sort({ createdAt: -1 });
    res.json(blogs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getBlogById = async (req, res) => {
  try {
    const { id } = req.params;
    const blog = await Blog.findById(id);
    if (!blog) return res.status(404).json({ message: 'Blog post not found' });
    res.json(blog);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createBlog = async (req, res) => {
  try {
    const blogData = { ...req.body };
    if (req.file) {
      blogData.image = req.file.path;
    }
    const blog = new Blog(blogData);
    const saved = await blog.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const blogData = { ...req.body };

    if (req.file) {
      // New image uploaded — delete old one from Cloudinary
      const existing = await Blog.findById(id);
      if (existing?.image) await destroyCloudinaryAsset(existing.image);
      blogData.image = req.file.path;
    }

    const updated = await Blog.findByIdAndUpdate(id, blogData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Blog post not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteBlog = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Blog post not found' });

    // Remove cover image from Cloudinary
    if (deleted.image) await destroyCloudinaryAsset(deleted.image);

    res.json({ message: 'Blog post deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 4. FACULTY CONTROLLERS
// ==========================================
export const getFaculty = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const faculty = await Faculty.find(query).sort({ createdAt: -1 });
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createFaculty = async (req, res) => {
  try {
    const facultyData = { ...req.body };
    if (req.file) {
      facultyData.image = req.file.path;
    }
    const faculty = new Faculty(facultyData);
    const saved = await faculty.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const facultyData = { ...req.body };

    if (req.file) {
      // New photo uploaded — delete old profile photo from Cloudinary
      const existing = await Faculty.findById(id);
      if (existing?.image) await destroyCloudinaryAsset(existing.image);
      facultyData.image = req.file.path;
    }

    const updated = await Faculty.findByIdAndUpdate(id, facultyData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Faculty member not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Faculty.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Faculty member not found' });

    // Remove profile photo from Cloudinary
    if (deleted.image) await destroyCloudinaryAsset(deleted.image);

    res.json({ message: 'Faculty member deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 5. PROGRAM CONTROLLERS
// ==========================================
export const getPrograms = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const programs = await Program.find(query).sort({ createdAt: 1 });
    res.json(programs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createProgram = async (req, res) => {
  try {
    const programData = { ...req.body };
    if (req.file) {
      programData.image = req.file.path;
    }
    const program = new Program(programData);
    const saved = await program.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const programData = { ...req.body };

    if (req.file) {
      // New image uploaded — delete old program cover from Cloudinary
      const existing = await Program.findById(id);
      if (existing?.image) await destroyCloudinaryAsset(existing.image);
      programData.image = req.file.path;
    }

    const updated = await Program.findByIdAndUpdate(id, programData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Program not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteProgram = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Program.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Program not found' });

    // Remove cover image from Cloudinary
    if (deleted.image) await destroyCloudinaryAsset(deleted.image);

    res.json({ message: 'Program deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 6. SCHOLARSHIP CONTROLLERS
// ==========================================
export const getScholarships = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const scholarships = await Scholarship.find(query).sort({ createdAt: -1 });
    res.json(scholarships);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createScholarship = async (req, res) => {
  try {
    const scholarship = new Scholarship(req.body);
    const saved = await scholarship.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateScholarship = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Scholarship.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Scholarship not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteScholarship = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Scholarship.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Scholarship not found' });
    res.json({ message: 'Scholarship deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 7. TESTIMONIAL CONTROLLERS
// ==========================================
export const getTestimonials = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const testimonials = await Testimonial.find(query).sort({ createdAt: -1 });
    res.json(testimonials);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTestimonial = async (req, res) => {
  try {
    const testimonial = new Testimonial(req.body);
    const saved = await testimonial.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Testimonial.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Testimonial not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteTestimonial = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Testimonial.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Testimonial not found' });
    res.json({ message: 'Testimonial deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 8. GALLERY CONTROLLERS
// ==========================================
export const getGalleryAlbums = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const albums = await GalleryAlbum.find(query).sort({ createdAt: -1 });
    res.json(albums);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGalleryAlbum = async (req, res) => {
  try {
    const albumData = { ...req.body };
    if (req.file) {
      albumData.cover = req.file.path;
    }
    if (!albumData.photos) albumData.photos = [];
    else if (typeof albumData.photos === 'string') {
      albumData.photos = JSON.parse(albumData.photos);
    }
    const album = new GalleryAlbum(albumData);
    const saved = await album.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateGalleryAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const albumData = { ...req.body };

    if (req.file) {
      // New cover uploaded — delete old cover from Cloudinary
      const existing = await GalleryAlbum.findById(id);
      if (existing?.cover) await destroyCloudinaryAsset(existing.cover);
      albumData.cover = req.file.path;
    }

    if (albumData.photos && typeof albumData.photos === 'string') {
      albumData.photos = JSON.parse(albumData.photos);
    }

    const updated = await GalleryAlbum.findByIdAndUpdate(id, albumData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Album not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteGalleryAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await GalleryAlbum.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Album not found' });

    // Remove album cover + all photos from Cloudinary in parallel
    const urlsToDelete = [
      deleted.cover,
      ...(deleted.photos || []).map((p) => p.url),
    ].filter(Boolean);

    await Promise.all(urlsToDelete.map((url) => destroyCloudinaryAsset(url)));

    res.json({ message: 'Album deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addPhotoToAlbum = async (req, res) => {
  try {
    const { id } = req.params;

    let photoUrl;
    if (req.file) {
      photoUrl = req.file.path;
    } else if (req.body && req.body.photoUrl) {
      photoUrl = req.body.photoUrl;
    } else {
      return res.status(400).json({ message: 'No file uploaded and no photoUrl provided' });
    }

    const album = await GalleryAlbum.findById(id);
    if (!album) return res.status(404).json({ message: 'Album not found' });

    album.photos.push({ url: photoUrl });
    const saved = await album.save();
    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const removePhotoFromAlbum = async (req, res) => {
  try {
    const { albumId, photoId } = req.params;
    const album = await GalleryAlbum.findById(albumId);
    if (!album) return res.status(404).json({ message: 'Album not found' });

    // Find the photo to delete before removing it from the array
    const photoToDelete = album.photos.find(
      (p) => String(p._id) === String(photoId) || String(p.id) === String(photoId)
    );

    album.photos = album.photos.filter(
      (p) => String(p._id) !== String(photoId) && String(p.id) !== String(photoId)
    );
    const saved = await album.save();

    // Now delete from Cloudinary after DB is updated
    if (photoToDelete?.url) await destroyCloudinaryAsset(photoToDelete.url);

    res.json(saved);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 9. SITE SETTINGS CONTROLLERS
// ==========================================
export const getSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = new SiteSettings();
      await settings.save();
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateSiteSettings = async (req, res) => {
  try {
    let settings = await SiteSettings.findOne();
    if (!settings) {
      settings = new SiteSettings(req.body);
    } else {
      Object.assign(settings, req.body);
    }
    const saved = await settings.save();
    res.json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// ==========================================
// 10. EXAM CONTROLLERS (Schedules, Notices, News)
// ==========================================
export const getExams = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const exams = await Exam.find(query).sort({ createdAt: -1 });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createExam = async (req, res) => {
  try {
    const examData = { ...req.body };
    if (req.file) {
      examData.attachment = req.file.path;
      examData.attachmentName = req.file.originalname || '';
    }
    const exam = new Exam(examData);
    const saved = await exam.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateExam = async (req, res) => {
  try {
    const { id } = req.params;
    const examData = { ...req.body };

    if (req.file) {
      const existing = await Exam.findById(id);
      if (existing?.attachment) {
        const isRaw = existing.attachment.includes('/raw/');
        await destroyCloudinaryAsset(existing.attachment, isRaw ? 'raw' : 'image');
      }
      examData.attachment = req.file.path;
      examData.attachmentName = req.file.originalname || '';
    }

    const updated = await Exam.findByIdAndUpdate(id, examData, { new: true });
    if (!updated) return res.status(404).json({ message: 'Exam item not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteExam = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Exam.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Exam item not found' });

    if (deleted.attachment) {
      const isRaw = deleted.attachment.includes('/raw/');
      await destroyCloudinaryAsset(deleted.attachment, isRaw ? 'raw' : 'image');
    }

    res.json({ message: 'Exam item deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ==========================================
// 11. ACADEMIC CALENDAR CONTROLLERS
// ==========================================
const detectCalendarFileType = (file, url = '') => {
  const mime = file?.mimetype || '';
  const name = (file?.originalname || url || '').toLowerCase();
  if (mime === 'application/pdf' || name.includes('.pdf')) return 'pdf';
  if (mime.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)(\?|$)/i.test(name)) return 'image';
  return 'pdf';
};

const normalizeExternalDownloadUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl;
  const match =
    rawUrl.match(/(?:drive|docs)\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/) ||
    rawUrl.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([a-zA-Z0-9_-]+)/);
  if (match) {
    return `https://drive.google.com/uc?export=download&id=${match[1]}`;
  }
  return rawUrl;
};

export const getAcademicCalendars = async (req, res) => {
  try {
    const query = getDivisionQuery(req);
    const calendars = await AcademicCalendar.find(query).sort({ isActive: -1, createdAt: -1 });
    res.json(calendars);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAcademicCalendar = async (req, res) => {
  try {
    const data = { ...req.body };
    const division = data.division || 'college';
    const isActive = data.isActive === undefined ? true : String(data.isActive) === 'true' || data.isActive === true;

    if (req.file) {
      data.fileUrl = req.file.path;
      data.fileName = req.file.originalname || data.fileName || 'Academic-Calendar';
      data.fileType = detectCalendarFileType(req.file, req.file.path);
      data.fileSize = req.file.size || 0;
    } else if (data.fileUrl) {
      data.fileType = data.fileType || detectCalendarFileType(null, data.fileUrl);
      if (!data.fileName) {
        data.fileName = data.fileType === 'pdf' ? 'Academic-Calendar.pdf' : 'Academic-Calendar';
      }
    } else {
      return res.status(400).json({ message: 'Please upload a file or provide a file URL.' });
    }

    if (isActive) {
      await AcademicCalendar.updateMany({ division }, { isActive: false });
    }

    const calendar = new AcademicCalendar({ ...data, division, isActive });
    const saved = await calendar.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const updateAcademicCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await AcademicCalendar.findById(id);
    if (!existing) return res.status(404).json({ message: 'Academic calendar not found' });

    const data = { ...req.body };

    if (req.file) {
      if (existing.fileUrl) {
        const isRaw = existing.fileUrl.includes('/raw/');
        await destroyCloudinaryAsset(existing.fileUrl, isRaw ? 'raw' : 'image');
      }
      data.fileUrl = req.file.path;
      data.fileName = req.file.originalname || data.fileName || 'Academic-Calendar';
      data.fileType = detectCalendarFileType(req.file, req.file.path);
      data.fileSize = req.file.size || 0;
    } else if (data.fileUrl && data.fileUrl !== existing.fileUrl) {
      if (existing.fileUrl) {
        const isRaw = existing.fileUrl.includes('/raw/');
        await destroyCloudinaryAsset(existing.fileUrl, isRaw ? 'raw' : 'image');
      }
      data.fileType = data.fileType || detectCalendarFileType(null, data.fileUrl);
    }

    if (data.isActive !== undefined) {
      const makeActive = String(data.isActive) === 'true' || data.isActive === true;
      data.isActive = makeActive;
      if (makeActive) {
        await AcademicCalendar.updateMany(
          { division: data.division || existing.division, _id: { $ne: id } },
          { isActive: false }
        );
      }
    }

    const updated = await AcademicCalendar.findByIdAndUpdate(id, data, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteAcademicCalendar = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await AcademicCalendar.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: 'Academic calendar not found' });

    if (deleted.fileUrl) {
      const isRaw = deleted.fileUrl.includes('/raw/');
      await destroyCloudinaryAsset(deleted.fileUrl, isRaw ? 'raw' : 'image');
    }

    res.json({ message: 'Academic calendar deleted successfully', id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const fetchAssetResponse = async (fileUrl) => {
  const targetUrl = normalizeExternalDownloadUrl(fileUrl);
  let upstream = await fetch(targetUrl);

  if (!upstream.ok && targetUrl.includes('res.cloudinary.com')) {
    const isRaw = targetUrl.includes('/raw/upload/');
    const resourceType = isRaw ? 'raw' : 'image';
    const match = isRaw
      ? targetUrl.match(/\/upload\/(?:v\d+\/)?(.+?)$/)
      : targetUrl.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[^.]+)?$/);

    if (match) {
      const publicId = decodeURIComponent(match[1]);
      const extMatch = targetUrl.match(/\.([a-zA-Z0-9]+)(?:\?|$)/);
      const format = isRaw ? '' : (extMatch ? extMatch[1] : '');

      // Try Cloudinary authenticated private download API (works even when public PDF delivery is disabled)
      const privateUrl = cloudinary.utils.private_download_url(publicId, format, {
        resource_type: resourceType,
        type: 'upload',
      });
      upstream = await fetch(privateUrl);

      if (!upstream.ok) {
        const signedUrl = cloudinary.url(publicId, {
          resource_type: resourceType,
          type: 'upload',
          sign_url: true,
          secure: true,
        });
        upstream = await fetch(signedUrl);
      }
    }
  }

  return upstream;
};

export const downloadAcademicCalendar = async (req, res) => {
  try {
    const { id, division = 'college', inline } = req.query;
    const calendar = id
      ? await AcademicCalendar.findById(id)
      : await AcademicCalendar.findOne({ division, isActive: true }).sort({ createdAt: -1 })
        || await AcademicCalendar.findOne({ division }).sort({ createdAt: -1 });

    if (!calendar || !calendar.fileUrl) {
      return res.status(404).json({ message: 'Academic calendar file not found' });
    }

    const upstream = await fetchAssetResponse(calendar.fileUrl);

    if (!upstream.ok) {
      return res.status(upstream.status || 502).json({
        message: `Unable to retrieve calendar file from storage (status ${upstream.status}).`,
      });
    }

    const contentType =
      upstream.headers.get('content-type') && !upstream.headers.get('content-type').includes('octet-stream')
        ? upstream.headers.get('content-type')
        : (calendar.fileType === 'pdf' ? 'application/pdf' : 'application/octet-stream');

    const safeFileName = (calendar.fileName || 'Academic-Calendar')
      .replace(/[^a-zA-Z0-9._-]/g, '_');
    const finalFileName =
      calendar.fileType === 'pdf' && !safeFileName.toLowerCase().endsWith('.pdf')
        ? `${safeFileName}.pdf`
        : safeFileName;

    const disposition = inline === '1' || inline === 'true' ? 'inline' : 'attachment';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `${disposition}; filename="${finalFileName}"`);

    const arrayBuffer = await upstream.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error('Error serving academic calendar download:', error);
    res.status(500).json({ message: 'Failed to retrieve academic calendar file.' });
  }
};

export const downloadExamAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    const { inline } = req.query;
    const exam = await Exam.findById(id);

    if (!exam || !exam.attachment) {
      return res.status(404).json({ message: 'Exam attachment not found' });
    }

    const upstream = await fetchAssetResponse(exam.attachment);
    if (!upstream.ok) {
      return res.status(upstream.status || 502).json({
        message: `Unable to retrieve exam file from storage (status ${upstream.status}).`,
      });
    }

    const isPdf = exam.attachment.toLowerCase().includes('.pdf') || (exam.attachmentName || '').toLowerCase().endsWith('.pdf');
    const contentType =
      upstream.headers.get('content-type') && !upstream.headers.get('content-type').includes('octet-stream')
        ? upstream.headers.get('content-type')
        : (isPdf ? 'application/pdf' : 'application/octet-stream');

    const safeFileName = (exam.attachmentName || 'Exam-Schedule')
      .replace(/[^a-zA-Z0-9._-]/g, '_');
    const disposition = inline === '1' || inline === 'true' ? 'inline' : 'attachment';
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeFileName}"`);

    const arrayBuffer = await upstream.arrayBuffer();
    res.send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error('Error serving exam attachment:', error);
    res.status(500).json({ message: 'Failed to retrieve exam attachment.' });
  }
};
