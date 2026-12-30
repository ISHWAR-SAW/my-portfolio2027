import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    profile: {
      name: String,
      headline: String,
      location: String,
      about: String,
      email: String,
      linkedin: String,
      github: String,
      resumeUrl: String,
      resumeName: String,
      resumeData: String,
    },
    skills: [String],
    projects: [Object],
    experience: [Object],
    education: [Object],
    certificates: [mongoose.Schema.Types.Mixed],
    courses: [Object],
    internships: [Object],
  },
  { timestamps: true }
);

export const Portfolio = mongoose.model('Portfolio', schema);

export const Admin = mongoose.model(
  'Admin',
  new mongoose.Schema(
    {
      name: { type: String, default: 'Admin User', trim: true },
      email: { type: String, unique: true, required: true, lowercase: true, trim: true },
      passwordHash: String,
      role: { type: String, default: 'admin' },
      status: { type: String, default: 'Active' },
    },
    { timestamps: true }
  )
);

export const Message = mongoose.model(
  'Message',
  new mongoose.Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 120 },
      email: { type: String, required: true, trim: true, maxlength: 180 },
      message: { type: String, required: true, trim: true, maxlength: 4000 },
      read: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const Visit = mongoose.model(
  'Visit',
  new mongoose.Schema(
    {
      path: { type: String, default: '/', maxlength: 200 },
      referrer: { type: String, default: '', maxlength: 500 },
    },
    { timestamps: true }
  )
);
