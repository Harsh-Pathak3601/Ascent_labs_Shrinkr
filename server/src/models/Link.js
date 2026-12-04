import mongoose from 'mongoose';

const linkSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    originalUrl: {
      type: String,
      required: true,
      trim: true,
    },
    shortCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    shortUrl: {
      type: String,
      required: true,
      trim: true,
    },
    customAlias: {
      type: String,
      default: null,
      trim: true,
      lowercase: true,
    },
    title: {
      type: String,
      default: '',
      trim: true,
      maxlength: 160,
    },
    description: {
      type: String,
      default: '',
      trim: true,
      maxlength: 400,
    },
    totalClicks: {
      type: Number,
      default: 0,
      min: 0,
    },
    uniqueVisitors: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: null,
      index: true,
    },
    passwordHash: {
      type: String,
      default: null,
      select: false,
    },
    hasPassword: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.passwordHash;
        delete ret.__v;
        return ret;
      },
    },
  }
);

linkSchema.index({ userId: 1, createdAt: -1 });
linkSchema.index({ userId: 1, totalClicks: -1 });

export const Link = mongoose.model('Link', linkSchema);
