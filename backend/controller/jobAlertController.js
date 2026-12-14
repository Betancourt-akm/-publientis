const JobAlert = require('../models/jobAlertModel');
const { createNotification } = require('./notificationController');

// Listar alertas activas del usuario autenticado
const getMyJobAlerts = async (req, res) => {
  try {
    const alerts = await JobAlert.find({ user: req.user._id, active: true })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Error al listar alertas de empleo:', error);
    return res.status(500).json({
      success: false,
      message: 'No se pudieron obtener tus alertas'
    });
  }
};

// Crear una nueva alerta de oportunidades
const createJobAlert = async (req, res) => {
  try {
    const {
      keyword = '',
      type = '',
      sponsorship = '',
      modality = '',
      location = '',
      program = ''
    } = req.body || {};

    const cleanPayload = {
      keyword: String(keyword || '').trim(),
      type: String(type || '').trim(),
      sponsorship: String(sponsorship || '').trim(),
      modality: String(modality || '').trim(),
      location: String(location || '').trim(),
      program: String(program || '').trim()
    };

    const hasAtLeastOneCriterion = Object.values(cleanPayload).some(Boolean);
    if (!hasAtLeastOneCriterion) {
      return res.status(400).json({
        success: false,
        message: 'Define al menos un criterio (palabra clave, tipo, patrocinio, modalidad, ciudad o facultad) para crear la alerta.'
      });
    }

    const activeCount = await JobAlert.countDocuments({ user: req.user._id, active: true });
    if (activeCount >= 10) {
      return res.status(400).json({
        success: false,
        message: 'Puedes mantener hasta 10 alertas activas. Elimina una para crear otra.'
      });
    }

    const existing = await JobAlert.findOne({
      user: req.user._id,
      active: true,
      ...cleanPayload
    }).lean();

    if (existing) {
      return res.status(200).json({
        success: true,
        message: 'Ya tienes una alerta activa con estos mismos criterios.',
        data: existing
      });
    }

    const alert = await JobAlert.create({
      user: req.user._id,
      ...cleanPayload,
      active: true
    });

    return res.status(201).json({
      success: true,
      message: 'Alerta guardada. Te notificaremos cuando se publique una oferta compatible.',
      data: alert
    });
  } catch (error) {
    console.error('Error al crear alerta de empleo:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'No se pudo guardar la alerta'
    });
  }
};

// Eliminar una alerta del usuario autenticado
const deleteJobAlert = async (req, res) => {
  try {
    const { alertId } = req.params;
    const deleted = await JobAlert.findOneAndDelete({
      _id: alertId,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Alerta no encontrada'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Alerta eliminada correctamente'
    });
  } catch (error) {
    console.error('Error al eliminar alerta:', error);
    return res.status(500).json({
      success: false,
      message: 'No se pudo eliminar la alerta'
    });
  }
};

// Verificar si una oferta recién aprobada/activada coincide con una alerta
const alertMatchesOffer = (alert, offer) => {
  if (alert.type && offer.type !== alert.type) return false;

  if (alert.sponsorship === 'patrocinada' && offer.compensation?.type !== 'remunerada') {
    return false;
  }
  if (
    alert.sponsorship === 'sin_patrocinio' &&
    !['no_remunerada', 'por_definir'].includes(offer.compensation?.type)
  ) {
    return false;
  }

  if (alert.modality && offer.modality !== alert.modality) return false;

  if (alert.location) {
    const locHaystack = `${offer.location?.city || ''} ${offer.location?.state || ''} ${offer.location?.country || ''}`.toLowerCase();
    if (!locHaystack.includes(alert.location.toLowerCase())) return false;
  }

  if (alert.program) {
    const progLower = alert.program.toLowerCase();
    const faculties = (offer.targetFaculties || []).join(' ').toLowerCase();
    const programs = (offer.targetPrograms || [])
      .map((p) => (typeof p === 'object' ? p.name : String(p)))
      .join(' ')
      .toLowerCase();
    const emphasis = (offer.pedagogicalEmphasis || '').toLowerCase();
    if (!`${faculties} ${programs} ${emphasis}`.includes(progLower)) return false;
  }

  if (alert.keyword) {
    const kw = alert.keyword.toLowerCase();
    const haystack = [
      offer.title || '',
      offer.description || '',
      ...(offer.tags || []),
      ...(offer.targetFaculties || [])
    ]
      .join(' ')
      .toLowerCase();
    if (!haystack.includes(kw)) return false;
  }

  return true;
};

// Disparar notificaciones persistentes cuando se aprueba/activa una oferta compatible
const notifyMatchingJobAlerts = async (jobOffer) => {
  try {
    if (!jobOffer || jobOffer.status !== 'activa') return;

    const activeAlerts = await JobAlert.find({ active: true }).lean();
    if (!activeAlerts.length) return;

    const notifiedUsers = new Set();
    const orgId = jobOffer.organization?._id
      ? String(jobOffer.organization._id)
      : String(jobOffer.organization || '');

    for (const alert of activeAlerts) {
      const userId = String(alert.user);
      if (userId === orgId || notifiedUsers.has(userId)) continue;

      if (alertMatchesOffer(alert, jobOffer)) {
        notifiedUsers.add(userId);
        await createNotification(
          alert.user,
          'match_found',
          'Nueva oportunidad compatible con tu alerta',
          `Se publicó "${jobOffer.title}"${jobOffer.organization?.name ? ` en ${jobOffer.organization.name}` : ''}. ¡Revísala y postúlate con tu perfil y procesos!`,
          { entityType: 'JobOffer', entityId: jobOffer._id },
          `/jobs/${jobOffer._id}`
        );
      }
    }
  } catch (error) {
    console.warn('No se pudieron procesar alertas de empleo:', error.message);
  }
};

module.exports = {
  getMyJobAlerts,
  createJobAlert,
  deleteJobAlert,
  notifyMatchingJobAlerts
};
