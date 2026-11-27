import mongoose from 'mongoose';

const academicCalendarSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  academicYear: { type: String, default: '' },
  description: { type: String, default: '' },
  fileUrl: { type: String, required: true },
  fileName: { type: String, default: 'Academic-Calendar' },
  fileType: { type: String, enum: ['pdf', 'image', 'other'], default: 'pdf' },
  fileSize: { type: Number, default: 0 },
  division: { type: String, enum: ['college', 'school'], default: 'college' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const AcademicCalendar = mongoose.model('AcademicCalendar', academicCalendarSchema);
export default AcademicCalendar;
