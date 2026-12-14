const {
  getPlatformConfig,
  updatePlatformConfig
} = require('../services/platformConfigService');

async function getPublicPlatformConfig(req, res) {
  try {
    const config = await getPlatformConfig();
    res.set('Cache-Control', 'public, max-age=15');
    return res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error al obtener configuración de módulos:', error);
    return res.status(500).json({
      success: false,
      message: 'No se pudo obtener la configuración de módulos de la plataforma.'
    });
  }
}

async function getAdminPlatformConfig(req, res) {
  try {
    const config = await getPlatformConfig({ forceRefresh: true });
    return res.status(200).json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('Error al obtener configuración de módulos (admin):', error);
    return res.status(500).json({
      success: false,
      message: 'No se pudo obtener la configuración de módulos.'
    });
  }
}

async function updateAdminPlatformConfig(req, res) {
  try {
    const updated = await updatePlatformConfig(req.body, req.user?._id || null);
    return res.status(200).json({
      success: true,
      message: 'Configuración de módulos actualizada correctamente.',
      data: updated
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;
    console.error('Error al actualizar configuración de módulos:', error);
    return res.status(statusCode).json({
      success: false,
      message: error.message || 'No se pudo actualizar la configuración de módulos.'
    });
  }
}

module.exports = {
  getPublicPlatformConfig,
  getAdminPlatformConfig,
  updateAdminPlatformConfig
};
