const express = require('express');
const router = express.Router();
const authToken = require('../middleware/authToken');
const { authorizeRoles } = require('../middleware/auth');
const {
  requestVerification,
  getPendingVerifications,
  approveVerification,
  rejectVerification,
  getVerificationStats,
  getVerificationCandidates,
  updateVerificationChecklist
} = require('../controller/verificationController');

// Todas las rutas requieren autenticación
router.use(authToken);

// Revisar o aprobar perfiles es solo para coordinación y administración
const requireReviewer = authorizeRoles('ADMIN', 'OWNER', 'FACULTY', 'DOCENTE');

// POST /api/verification/request - Solicitar verificación (Egresado)
router.post('/request', requestVerification);

// GET /api/verification/pending - Pendientes (Coordinador/Facultad/Admin)
router.get('/pending', requireReviewer, getPendingVerifications);

// PUT /api/verification/approve/:userId - Aprobar (Coordinador)
router.put('/approve/:userId', requireReviewer, approveVerification);

// PUT /api/verification/reject/:userId - Rechazar (Coordinador)
router.put('/reject/:userId', requireReviewer, rejectVerification);

// GET /api/verification/stats - Estadísticas (Dashboard)
router.get('/stats', requireReviewer, getVerificationStats);

// GET /api/verification/candidates - Listado para auditoría documental/legal
router.get('/candidates', getVerificationCandidates);

// PUT /api/verification/checklist/:userId - Marcar checklist documental y Ley 1918
router.put('/checklist/:userId', updateVerificationChecklist);

module.exports = router;
