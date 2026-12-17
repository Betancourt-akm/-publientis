const mongoose = require('mongoose');
const User = require('../models/userModel');
const JobOffer = require('../models/jobOfferModel');
const PracticeEvaluation = require('../models/practiceEvaluationModel');

const ENTITY_TYPE_LABELS = {
  colegio_privado: 'Colegio Privado',
  jardin_cdi: 'Jardín Infantil / CDI',
  instituto_idiomas_academia: 'Instituto de Idiomas / Academia',
  preuniversitario: 'Preuniversitario',
  caja_compensacion_edtech: 'Caja de Compensación / EdTech',
  empresa: 'Empresa / Entidad Aliada'
};

const getPublicOrganizationProfile = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Identificador de empresa inválido'
      });
    }

    const org = await User.findById(id)
      .select('name profilePic role profileStatus address university organizationInfo organizationType bio website sector createdAt')
      .populate('university', 'name')
      .lean();

    if (!org) {
      return res.status(404).json({
        success: false,
        message: 'Empresa o entidad no encontrada'
      });
    }

    const activeOfferFilter = {
      organization: id,
      status: 'activa',
      $or: [
        { applicationDeadline: { $gte: new Date() } },
        { applicationDeadline: null },
        { applicationDeadline: { $exists: false } }
      ]
    };

    const [activeOffers, ratingSummary, publicReviews] = await Promise.all([
      JobOffer.find(activeOfferFilter)
        .populate('organization', 'name profilePic profileStatus')
        .populate('targetPrograms', 'name')
        .populate('university', 'name')
        .sort('-createdAt')
        .limit(20)
        .lean(),
      PracticeEvaluation.getAverageRating(id, false).catch(() => ({
        count: 0,
        overall: 0,
        professionalism: 0,
        support: 0,
        recommendationRate: 0
      })),
      PracticeEvaluation.find({
        evaluated: id,
        evaluatorType: 'student',
        isPublic: true
      })
        .select('ratings strengths comments createdAt evaluator')
        .populate('evaluator', 'name profilePic program')
        .sort('-createdAt')
        .limit(10)
        .lean()
        .catch(() => [])
    ]);

    const agreementUniversities = [];
    if (org.university?.name) {
      agreementUniversities.push(org.university.name);
    }
    for (const offer of activeOffers) {
      if (offer.university?.name && !agreementUniversities.includes(offer.university.name)) {
        agreementUniversities.push(offer.university.name);
      }
    }

    const city = org.address?.city || org.organizationInfo?.city || '';
    const state = org.address?.state || org.organizationInfo?.state || '';
    const location = [city, state].filter(Boolean).join(', ');

    const organization = {
      _id: org._id,
      name: org.name || 'Empresa / Entidad',
      profilePic: org.profilePic || '',
      description:
        org.organizationInfo?.description ||
        org.bio ||
        'Entidad del ecosistema educativo privado, no formal o empresarial vinculada a Publientis.',
      organizationType: org.organizationType || '',
      organizationTypeLabel:
        ENTITY_TYPE_LABELS[org.organizationType] ||
        org.organizationInfo?.sector ||
        org.sector ||
        'Institución Educativa / Sector Privado',
      sector: org.organizationInfo?.sector || org.sector || 'Educación privada y sector productivo',
      website: org.organizationInfo?.website || org.website || '',
      location,
      isVerified: org.profileStatus === 'verified',
      hasAgreement: agreementUniversities.length > 0,
      agreementUniversities,
      memberSince: org.createdAt
    };

    return res.status(200).json({
      success: true,
      data: {
        organization,
        activeOffers,
        ratingSummary,
        reviews: publicReviews
      }
    });
  } catch (error) {
    console.error('Error al obtener ficha pública de empresa:', error);
    return res.status(500).json({
      success: false,
      message: 'No se pudo cargar la ficha pública de la empresa'
    });
  }
};

module.exports = {
  getPublicOrganizationProfile
};
