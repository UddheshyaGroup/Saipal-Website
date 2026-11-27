import mongoose from 'mongoose';

const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: {
    type: String,
    enum: ['schedule', 'notice', 'news'],
    default: 'schedule',
  },
  program: { type: String, default: 'All College' },
  examDate: { type: String, default: '' },
  publishedDate: { type: String, default: '' },
  description: { type: String, default: '' },
  attachment: { type: String, default: '' },
  attachmentName: { type: String, default: '' },
  division: { type: String, enum: ['college', 'school', 'all'], default: 'college' },
  status: { type: String, enum: ['published', 'draft'], default: 'published' },
}, { timestamps: true });

const Exam = mongoose.model('Exam', examSchema);
export default Exam;
