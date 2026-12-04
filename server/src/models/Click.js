import mongoose from 'mongoose';

const clickSchema = new mongoose.Schema(
  {
    linkId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Link',
      required: true,
      index: true,
    },
    clickedAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
    country: {
      type: String,
      default: 'Unknown',
    },
    city: {
      type: String,
      default: null,
    },
    deviceType: {
      type: String,
      default: 'Desktop',
    },
    browser: {
      type: String,
      default: 'Other',
    },
    operatingSystem: {
      type: String,
      default: 'Other',
    },
    referrer: {
      type: String,
      default: 'Direct',
    },
    visitorIdentifier: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: false,
    versionKey: false,
  }
);

clickSchema.index({ linkId: 1, clickedAt: -1 });
clickSchema.index({ linkId: 1, visitorIdentifier: 1 });

export const Click = mongoose.model('Click', clickSchema);

