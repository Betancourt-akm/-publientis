// middleware/roleMiddleware.js
const userModel = require("../models/userModel");

/**
 * @param {String} userId
 * @returns {Promise<Boolean>}
 */
async function isAdmin(userId) {
  const u = await userModel.findById(userId);
  return !!(u && u.role === 'ADMIN');
}

/**
 * @param {String} userId
 * @returns {Promise<Boolean>}
 */
async function isTeacher(userId) {
  const u = await userModel.findById(userId);
  return !!(u && (u.role === 'DOCENTE' || u.role === 'FACULTY'));
}

/**
 * @param {String} userId
 * @returns {Promise<Boolean>}
 */
async function isStudent(userId) {
  const u = await userModel.findById(userId);
  return !!(u && (u.role === 'STUDENT' || u.role === 'USER'));
}

module.exports = {
  isAdmin,
  isTeacher,
  isStudent
};
