const mongoose = require('mongoose');

const jobAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user',
      required: true,
      index: true
    },
    keyword: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ''
    },
    type: {
      type: String,
      enum: ['', 'practica', 'empleo', 'voluntariado', 'investigacion'],
      default: ''
    },
    sponsorship: {
      type: String,
      enum: ['', 'patrocinada', 'sin_patrocinio'],
      default: ''
    },
    modality: {
      type: String,
      enum: ['', 'presencial', 'remoto', 'hibrido'],
      default: ''
    },
    location: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },
    program: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ''
    },
    active: {
      type: Boolean,
      default: true,
      index: true
    }
  },
  {
    timestamps: true
  }
);

jobAlertSchema.index({ user: 1, active: 1, createdAt: -1 });

const JobAlert = mongoose.models.JobAlert || mongoose.model('JobAlert', jobAlertSchema);

module.exports = JobAlert;
