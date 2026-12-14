const express = require('express');
const router = express.Router();
const {
  searchTalent,
  searchJobs,
  getAllPrograms,
  getMarketplaceStats
} = require('../controller/marketplaceSearchController');
const { getPublicOrganizationProfile } = require('../controller/organizationPublicController');

// Todas las rutas son PÚBLICAS (el marketplace es público)
router.get('/search-talent', searchTalent);
router.get('/search-jobs', searchJobs);
router.get('/programs', getAllPrograms);
router.get('/stats', getMarketplaceStats);
router.get('/organizations/:id', getPublicOrganizationProfile);

module.exports = router;
