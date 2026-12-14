const PlatformConfig = require('../models/platformConfigModel');

const DEFAULT_FLAGS = Object.freeze({
  academicAndJobsEnabled: true,
  studentShowcaseEnabled: true,
  socialNetworkEnabled: false,
  marketplaceEnabled: false
});

const ALLOWED_FLAG_KEYS = Object.keys(DEFAULT_FLAGS);
const CACHE_TTL_MS = 15 * 1000;

let cachedConfig = null;
let cachedAt = 0;

function formatConfigDoc(doc) {
  return {
    academicAndJobsEnabled:
      typeof doc?.academicAndJobsEnabled === 'boolean'
        ? doc.academicAndJobsEnabled
        : DEFAULT_FLAGS.academicAndJobsEnabled,
    studentShowcaseEnabled:
      typeof doc?.studentShowcaseEnabled === 'boolean'
        ? doc.studentShowcaseEnabled
        : DEFAULT_FLAGS.studentShowcaseEnabled,
    socialNetworkEnabled:
      typeof doc?.socialNetworkEnabled === 'boolean'
        ? doc.socialNetworkEnabled
        : DEFAULT_FLAGS.socialNetworkEnabled,
    marketplaceEnabled:
      typeof doc?.marketplaceEnabled === 'boolean'
        ? doc.marketplaceEnabled
        : DEFAULT_FLAGS.marketplaceEnabled,
    updatedAt: doc?.updatedAt || null
  };
}

function invalidateConfigCache() {
  cachedConfig = null;
  cachedAt = 0;
}

async function getPlatformConfig({ forceRefresh = false } = {}) {
  const now = Date.now();
  if (!forceRefresh && cachedConfig && now - cachedAt < CACHE_TTL_MS) {
    return cachedConfig;
  }

  let doc = await PlatformConfig.findOne({ key: 'global' }).lean();

  if (!doc) {
    doc = await PlatformConfig.findOneAndUpdate(
      { key: 'global' },
      { $setOnInsert: { key: 'global', ...DEFAULT_FLAGS } },
      { new: true, upsert: true }
    ).lean();
  }

  cachedConfig = formatConfigDoc(doc);
  cachedAt = now;
  return cachedConfig;
}

async function updatePlatformConfig(updates = {}, adminUserId = null) {
  const sanitized = {};

  for (const key of ALLOWED_FLAG_KEYS) {
    if (Object.prototype.hasOwnProperty.call(updates, key)) {
      if (typeof updates[key] !== 'boolean') {
        const err = new Error(`El campo "${key}" debe ser un valor booleano (true/false).`);
        err.statusCode = 400;
        throw err;
      }
      sanitized[key] = updates[key];
    }
  }

  if (Object.keys(sanitized).length === 0) {
    const err = new Error('Debe enviar al menos un interruptor válido para actualizar.');
    err.statusCode = 400;
    throw err;
  }

  if (adminUserId) {
    sanitized.updatedBy = adminUserId;
  }

  const doc = await PlatformConfig.findOneAndUpdate(
    { key: 'global' },
    {
      $setOnInsert: { key: 'global' },
      $set: sanitized
    },
    { new: true, upsert: true, runValidators: true }
  ).lean();

  invalidateConfigCache();
  cachedConfig = formatConfigDoc(doc);
  cachedAt = Date.now();
  return cachedConfig;
}

async function isModuleEnabled(flagName) {
  if (!ALLOWED_FLAG_KEYS.includes(flagName)) {
    return true;
  }
  try {
    const config = await getPlatformConfig();
    return Boolean(config[flagName]);
  } catch (error) {
    console.error(`[PlatformConfig] Error verificando módulo "${flagName}":`, error.message);
    return Boolean(DEFAULT_FLAGS[flagName]);
  }
}

module.exports = {
  DEFAULT_FLAGS,
  ALLOWED_FLAG_KEYS,
  getPlatformConfig,
  updatePlatformConfig,
  isModuleEnabled,
  invalidateConfigCache
};
