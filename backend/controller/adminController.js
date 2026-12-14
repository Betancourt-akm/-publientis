const User = require('../models/userModel');

// Obtener estadísticas generales del sistema Publientis
async function getSystemStats(req, res) {
  try {
    const [
      totalUsers,
      totalStudents,
      totalOrganizations,
      totalFaculty,
      totalAdmins
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: { $in: ['STUDENT', 'USER'] } }),
      User.countDocuments({ role: 'ORGANIZATION' }),
      User.countDocuments({ role: { $in: ['FACULTY', 'DOCENTE'] } }),
      User.countDocuments({ role: { $in: ['ADMIN', 'OWNER'] } })
    ]);

    res.json({
      success: true,
      data: {
        totalUsers,
        totalStudents,
        totalOrganizations,
        totalFaculty,
        totalAdmins
      }
    });
  } catch (error) {
    console.error('Error al obtener estadísticas del sistema:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor'
    });
  }
}

module.exports = {
  getSystemStats
};
