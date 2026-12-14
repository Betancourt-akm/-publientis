const { isModuleEnabled } = require('../services/platformConfigService');

const MODULE_MESSAGES = {
  academicAndJobsEnabled:
    'El módulo de prácticas académicas y empleabilidad se encuentra temporalmente en pausa.',
  studentShowcaseEnabled:
    'La vitrina de procesos y talento estudiantil se encuentra temporalmente en pausa.',
  socialNetworkEnabled:
    'El módulo de red social, amigos y mensajería social se encuentra desactivado actualmente.',
  marketplaceEnabled:
    'El módulo de tienda y catálogo comercial se encuentra desactivado actualmente.'
};

function requireModule(flagName, customMessage) {
  return async (req, res, next) => {
    try {
      const enabled = await isModuleEnabled(flagName);
      if (!enabled) {
        return res.status(503).json({
          success: false,
          code: 'MODULE_DISABLED',
          module: flagName,
          message:
            customMessage ||
            MODULE_MESSAGES[flagName] ||
            'Este módulo se encuentra temporalmente desactivado.'
        });
      }
      return next();
    } catch (error) {
      console.error(`[requireModule] Error evaluando "${flagName}":`, error);
      return next();
    }
  };
}

module.exports = requireModule;
