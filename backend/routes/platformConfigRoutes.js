const express = require('express');
const router = express.Router();
const { getPublicPlatformConfig } = require('../controller/platformConfigController');

// Endpoint público: GET /api/platform/config
router.get('/config', getPublicPlatformConfig);

module.exports = router;
