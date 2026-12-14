const mongoose = require('mongoose');

const platformConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'global',
      immutable: true
    },
    academicAndJobsEnabled: {
      type: Boolean,
      default: true
    },
    studentShowcaseEnabled: {
      type: Boolean,
      default: true
    },
    socialNetworkEnabled: {
      type: Boolean,
      default: false
    },
    marketplaceEnabled: {
      type: Boolean,
      default: false
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: true
  }
);

const PlatformConfig =
  mongoose.models.PlatformConfig ||
  mongoose.model('PlatformConfig', platformConfigSchema);

module.exports = PlatformConfig;
