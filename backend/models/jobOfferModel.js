const mongoose = require('mongoose');

const jobOfferSchema = new mongoose.Schema({
  // Organización que publica la oferta
  organization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    required: true
  },
  // Información de la oferta
  title: {
    type: String,
    required: [true, 'El título es obligatorio'],
    trim: true,
    maxlength: [150, 'El título no puede superar 150 caracteres']
  },
  description: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    maxlength: [5000, 'La descripción no puede superar 5000 caracteres']
  },
  // Tipo de vinculación
  type: {
    type: String,
    enum: ['practica', 'empleo', 'voluntariado', 'investigacion'],
    required: [true, 'El tipo de oferta es obligatorio']
  },
  // Modalidad
  modality: {
    type: String,
    enum: ['presencial', 'remoto', 'hibrido'],
    default: 'presencial'
  },
  // Ubicación (si aplica)
  location: {
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    country: { type: String, default: 'Colombia' }
  },
  // Requisitos
  requirements: [{
    type: String,
    trim: true
  }],
  // NUEVA JERARQUÍA: Universidad con convenio
  university: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'University',
    index: true
  },
  
  // NUEVA JERARQUÍA: Programas Académicos destino (match específico)
  targetPrograms: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicProgram'
  }],
  
  // LEGACY: Facultades objetivo (mantener temporalmente)
  targetFaculties: [{
    type: String,
    enum: [
      'Ingeniería',
      'Medicina',
      'Derecho',
      'Administración',
      'Educación',
      'Ciencias',
      'Artes',
      'Arquitectura',
      'Psicología',
      'Comunicación'
    ]
  }],
  // Compensación
  compensation: {
    type: { type: String, enum: ['remunerada', 'no_remunerada', 'por_definir'], default: 'por_definir' },
    amount: { type: Number, default: 0 },
    currency: { type: String, default: 'COP' }
  },
  // Vacantes
  slots: {
    type: Number,
    default: 1,
    min: [1, 'Debe haber al menos 1 vacante']
  },
  // Duración estimada
  duration: {
    value: { type: Number, default: 0 },
    unit: { type: String, enum: ['dias', 'semanas', 'meses'], default: 'meses' }
  },
  // Fechas
  applicationDeadline: {
    type: Date
  },
  startDate: {
    type: Date
  },
  // Estado de la oferta
  status: {
    type: String,
    enum: ['activa', 'cerrada', 'pausada', 'pendiente_aprobacion', 'rechazada', 'borrador'],
    default: 'pendiente_aprobacion'
  },
  // Estado de aprobación (para control de calidad)
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'user',
    default: null
  },
  approvedAt: {
    type: Date,
    default: null
  },
  rejectionReason: {
    type: String,
    default: ''
  },
  // Métricas
  viewCount: {
    type: Number,
    default: 0
  },
  applicationCount: {
    type: Number,
    default: 0
  },
  // Tags para búsqueda
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  // Énfasis pedagógico específico
  pedagogicalEmphasis: {
    type: String,
    default: ''
  },
  // Programas académicos elegibles
  targetPrograms: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AcademicProgram'
  }],
  // Tags pedagógicos requeridos
  requiredPedagogicalTags: [{
    type: String,
    trim: true
  }],
  // Nivel de práctica requerido
  practiceLevel: {
    type: String,
    enum: ['Práctica I', 'Práctica II', 'Práctica Rural', 'Práctica Profesional', 'Cualquier nivel'],
    default: 'Cualquier nivel'
  },
  // Institución educativa vinculada (para matching con convenios)
  linkedInstitution: {
    type: String,
    default: ''
  },
  // Etiqueta de Reemplazo Urgente (24h) para colegios e instituciones
  isUrgentReplacement: {
    type: Boolean,
    default: false,
    index: true
  },
  // Etapa formativa / laboral buscada
  targetStage: {
    type: String,
    enum: ['', 'practicante_curso', 'tesista', 'egresado_joven', 'cualquiera'],
    default: '',
    index: true
  },
  // Universidad de origen preferida o con convenio (código extensible: udea, upb, usb_medellin, unal_medellin)
  originUniversity: {
    type: String,
    trim: true,
    default: '',
    index: true
  },
  // Tipo de entidad educativa / privada que publica la oferta
  organizationType: {
    type: String,
    enum: [
      '',
      'colegio_privado',
      'jardin_cdi',
      'instituto_idiomas_academia',
      'preuniversitario',
      'caja_compensacion_edtech',
      'empresa'
    ],
    default: '',
    index: true
  },
  // Preguntas filtro opcionales definidas por la organización
  screeningQuestions: [{
    question: {
      type: String,
      trim: true,
      maxlength: [300, 'La pregunta no puede superar 300 caracteres']
    },
    required: {
      type: Boolean,
      default: false
    }
  }],
  // Aprobación específica por programa
  programApprovals: [{
    program: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AcademicProgram'
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'user'
    },
    approvedAt: Date,
    notes: String
  }]
}, {
  timestamps: true
});

// Índices para búsqueda eficiente
jobOfferSchema.index({ status: 1, type: 1 });
jobOfferSchema.index({ organization: 1 });
jobOfferSchema.index({ targetFaculties: 1 });
jobOfferSchema.index({ applicationDeadline: 1 });
jobOfferSchema.index({ tags: 1 });
jobOfferSchema.index({ title: 'text', description: 'text', tags: 'text' });

const JobOffer = mongoose.model('JobOffer', jobOfferSchema);
module.exports = JobOffer;
