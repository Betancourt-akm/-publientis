const { body, param, query, validationResult } = require('express-validator');

// Middleware para manejar errores de validación
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => ({
      field: error.path || error.param,
      message: error.msg,
      value: error.value
    }));
    
    console.log(`🚨 [VALIDATION ERROR] ${req.method} ${req.originalUrl} - IP: ${req.clientIP}`, errorMessages);
    
    return res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errorMessages
    });
  }
  
  next();
};

// Validaciones para autenticación
const authValidation = {
  register: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Email debe ser válido'),
    
    body('password')
      .isLength({ min: 8 })
      .withMessage('Contraseña debe tener al menos 8 caracteres')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Contraseña debe contener al menos: 1 minúscula, 1 mayúscula, 1 número y 1 carácter especial'),
    
    body('firstName')
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .withMessage('Nombre debe tener entre 2-50 caracteres y solo letras'),
    
    body('lastName')
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .withMessage('Apellido debe tener entre 2-50 caracteres y solo letras'),
    
    body('role')
      .optional()
      .isIn(['STUDENT', 'USER', 'ORGANIZATION', 'FACULTY', 'DOCENTE', 'ADMIN', 'OWNER'])
      .withMessage('Rol inválido'),
    
    body('phone')
      .optional()
      .isMobilePhone('es-CO')
      .withMessage('Teléfono debe ser válido para Colombia'),
    
    handleValidationErrors
  ],

  login: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Email debe ser válido'),
    
    body('password')
      .notEmpty()
      .withMessage('Contraseña es requerida'),
    
    handleValidationErrors
  ],

  forgotPassword: [
    body('email')
      .isEmail()
      .normalizeEmail()
      .withMessage('Email debe ser válido'),
    
    handleValidationErrors
  ],

  resetPassword: [
    body('token')
      .notEmpty()
      .isLength({ min: 64, max: 64 })
      .withMessage('Token de reset inválido'),
    
    body('password')
      .isLength({ min: 8 })
      .withMessage('Contraseña debe tener al menos 8 caracteres')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Contraseña debe contener al menos: 1 minúscula, 1 mayúscula, 1 número y 1 carácter especial'),
    
    handleValidationErrors
  ]
};

// Validaciones para perfil de usuario
const userValidation = {
  updateProfile: [
    body('firstName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .withMessage('Nombre debe tener entre 2-50 caracteres y solo letras'),
    
    body('lastName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 50 })
      .matches(/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/)
      .withMessage('Apellido debe tener entre 2-50 caracteres y solo letras'),
    
    body('phone')
      .optional()
      .isMobilePhone('es-CO')
      .withMessage('Teléfono debe ser válido para Colombia'),
    
    body('bio')
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage('Biografía no puede exceder 500 caracteres'),
    
    handleValidationErrors
  ],

  changePassword: [
    body('currentPassword')
      .notEmpty()
      .withMessage('Contraseña actual es requerida'),
    
    body('newPassword')
      .isLength({ min: 8 })
      .withMessage('Nueva contraseña debe tener al menos 8 caracteres')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
      .withMessage('Nueva contraseña debe contener al menos: 1 minúscula, 1 mayúscula, 1 número y 1 carácter especial'),
    
    handleValidationErrors
  ]
};

// Validaciones para parámetros de URL
const paramValidation = {
  mongoId: [
    param('id')
      .isMongoId()
      .withMessage('ID inválido'),
    
    handleValidationErrors
  ],

  userId: [
    param('userId')
      .isMongoId()
      .withMessage('ID de usuario inválido'),
    
    handleValidationErrors
  ]
};

// Validaciones para queries
const queryValidation = {
  pagination: [
    query('page')
      .optional()
      .isInt({ min: 1 })
      .withMessage('Página debe ser un número mayor a 0'),
    
    query('limit')
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage('Límite debe estar entre 1 y 100'),
    
    handleValidationErrors
  ],

  search: [
    query('q')
      .optional()
      .trim()
      .isLength({ min: 1, max: 100 })
      .withMessage('Búsqueda debe tener entre 1-100 caracteres'),
    
    handleValidationErrors
  ]
};

module.exports = {
  authValidation,
  userValidation,
  paramValidation,
  queryValidation,
  handleValidationErrors
};
