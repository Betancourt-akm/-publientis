const express = require('express');
const router = express.Router();

// Importar todas las rutas
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const adminRoutes = require('./adminRoutes');
const adminVendorRoutes = require('./adminVendorRoutes');
const productRoutes = require('./productRoutes');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');
const wishlistRoutes = require('./wishlistRoutes');
const vendorRoutes = require('./vendorRoutes');
const paymentRoutes = require('./paymentRoutes');
const wompiRoutes = require('./wompiRoutes');
const transactionRoutes = require('./transactionRoutes');
const trackingRoutes = require('./trackingRoutes');
const couponRoutes = require('./couponRoutes');
const searchRoutes = require('./searchRoutes');
const productReviewRoutes = require('./productReviewRoutes');
const analyticsRoutes = require('./analyticsRoutes');
const recommendationRoutes = require('./recommendationRoutes');
const seoRoutes = require('./seoRoutes');
const compareRoutes = require('./compareRoutes');
const priceAlertRoutes = require('./priceAlertRoutes');
const healthRoutes = require('./health.routes');
const uploadRoutes = require('./uploadRoutes');
const debugRoutes = require('./debugRoutes');
const academicRoutes = require('../modules/academic/routes');
const chatRoutes = require('./chat.routes');
const friendsRoutes = require('./friends.routes');
const jobOfferRoutes = require('./jobOfferRoutes');
const jobApplicationRoutes = require('./jobApplicationRoutes');
const academicProgramRoutes = require('./academicProgramRoutes');
const userProfileRoutes = require('./userProfileRoutes');
const applicationChatRoutes = require('./applicationChatRoutes');
const subscriptionRoutes = require('./subscriptionRoutes');
const portfolioRoutes = require('./portfolioRoutes');
const notificationRoutes = require('./notificationRoutes');
const favoritesRoutes = require('./favoritesRoutes');
const employabilityStatsRoutes = require('./employabilityStatsRoutes');
const cvRoutes = require('./cvRoutes');
const evaluationRoutes = require('./evaluationRoutes');
const adminStatsRoutes = require('./adminStatsRoutes');
const trackingMatrixRoutes = require('./trackingMatrixRoutes');
const hierarchyRoutes = require('./hierarchyRoutes');
const matchmakingRoutes = require('./matchmakingRoutes');
const verificationRoutes = require('./verificationRoutes');
const marketplaceRoutes = require('./marketplaceRoutes');
const identityRoutes = require('./identityRoutes');
const platformConfigRoutes = require('./platformConfigRoutes');
const requireModule = require('../middleware/requireModule');

console.log('🛒 Publientis Routes cargadas');

// --- Montar Enrutadores con sus Prefijos ---
// Nota: El prefijo /api se agrega en index.js principal

// Configuración pública de módulos (Feature Flags)
router.use('/platform', platformConfigRoutes); // Ruta final: /api/platform/config

// Autenticación y Usuarios
router.use('/auth', authRoutes); // Ruta final: /api/auth
router.use('/users', userRoutes); // Ruta final: /api/users
router.use('/admin/vendors', adminVendorRoutes); // Ruta final: /api/admin/vendors
router.use('/admin', adminRoutes); // Ruta final: /api/admin

// E-commerce Routes (controlado por marketplaceEnabled)
const requireMarketplace = requireModule('marketplaceEnabled');
router.use('/wishlist', requireMarketplace, wishlistRoutes); // Ruta final: /api/wishlist
router.use('/products', requireMarketplace, productRoutes); // Ruta final: /api/products
router.use('/vendors', requireMarketplace, vendorRoutes); // Ruta final: /api/vendors
router.use('/cart', requireMarketplace, cartRoutes); // Ruta final: /api/cart
router.use('/orders', requireMarketplace, orderRoutes); // Ruta final: /api/orders

// Pagos y Transacciones de tienda (controlado por marketplaceEnabled)
router.use('/payment', requireMarketplace, paymentRoutes); // Ruta final: /api/payment (PayPal)
router.use('/wompi', requireMarketplace, wompiRoutes); // Ruta final: /api/wompi (Wompi - Colombia)
router.use('/transactions', requireMarketplace, transactionRoutes); // Ruta final: /api/transactions
router.use('/tracking', requireMarketplace, trackingRoutes); // Ruta final: /api/tracking
router.use('/coupons', requireMarketplace, couponRoutes); // Ruta final: /api/coupons
router.use('/search', searchRoutes); // Ruta final: /api/search (PÚBLICO)

// Reviews y Calificaciones de Productos
router.use('/product-reviews', requireMarketplace, productReviewRoutes); // Ruta final: /api/product-reviews
router.use('/analytics', analyticsRoutes); // Ruta final: /api/analytics (Admin)
router.use('/recommendations', requireMarketplace, recommendationRoutes); // Ruta final: /api/recommendations
router.use('/seo', seoRoutes); // Ruta final: /api/seo (Público)
router.use('/compare', requireMarketplace, compareRoutes); // Ruta final: /api/compare
router.use('/price-alerts', requireMarketplace, priceAlertRoutes); // Ruta final: /api/price-alerts
router.use('/health', healthRoutes); // Ruta final: /api/health
router.use('/upload', uploadRoutes); // Ruta final: /api/upload
if (process.env.NODE_ENV !== 'production') {
  router.use('/', debugRoutes); // Ruta final: /api/debug (solo desarrollo)
}

// Academic Module (FIS Connect - Vitrina de perfiles y evidencias)
const requireShowcase = requireModule('studentShowcaseEnabled');
const requireSocial = requireModule('socialNetworkEnabled');
const requireAcademicAndJobs = requireModule('academicAndJobsEnabled');

router.use('/academic', requireShowcase, academicRoutes); // Ruta final: /api/academic

// Chat peer-to-peer y sistema de amigos (controlado por socialNetworkEnabled)
router.use('/chat', requireSocial, chatRoutes); // Ruta final: /api/chat
router.use('/friends', requireSocial, friendsRoutes); // Ruta final: /api/friends

// Vinculación Laboral y Prácticas (controlado por academicAndJobsEnabled)
router.use('/jobs', requireAcademicAndJobs, jobOfferRoutes); // Ruta final: /api/jobs
router.use('/job-applications', requireAcademicAndJobs, jobApplicationRoutes); // Ruta final: /api/job-applications

// Programas Académicos y Perfiles Pedagógicos
router.use('/academic-programs', academicProgramRoutes); // Ruta final: /api/academic-programs
router.use('/profile', userProfileRoutes); // Ruta final: /api/profile
router.use('/applications', requireAcademicAndJobs, applicationChatRoutes); // Ruta final: /api/applications (chat integration)

// Suscripciones (Plan PRO para organizaciones)
router.use('/subscriptions', subscriptionRoutes); // Ruta final: /api/subscriptions

// Portafolio Profesional Pedagógico
router.use('/portfolio', requireAcademicAndJobs, portfolioRoutes); // Ruta final: /api/portfolio

// Sistema de Notificaciones Persistentes
router.use('/notifications', notificationRoutes); // Ruta final: /api/notifications

// Sistema de Favoritos/Candidatos Guardados
router.use('/favorites', requireAcademicAndJobs, favoritesRoutes); // Ruta final: /api/favorites

// Estadísticas de Empleabilidad (Faculty/Admin)
router.use('/stats/employability', employabilityStatsRoutes); // Ruta final: /api/stats/employability

// Generador de CV Pedagógico
router.use('/cv', requireAcademicAndJobs, cvRoutes); // Ruta final: /api/cv

// Sistema de Evaluaciones Post-Práctica
router.use('/evaluations', requireAcademicAndJobs, evaluationRoutes); // Ruta final: /api/evaluations

// Estadísticas y Gestión del Admin Panel
router.use('/admin/stats', adminStatsRoutes); // Ruta final: /api/admin/stats

// Matriz de Seguimiento (Dashboard Reactivo)
router.use('/admin/tracking-matrix', trackingMatrixRoutes); // Ruta final: /api/admin/tracking-matrix

// Jerarquía Académica (Universidad → Facultad → Programa)
router.use('/hierarchy', hierarchyRoutes); // Ruta final: /api/hierarchy

// Matchmaking
router.use('/matchmaking', requireAcademicAndJobs, matchmakingRoutes); // Ruta final: /api/matchmaking

// Verificación Académica
router.use('/verification', verificationRoutes); // Ruta final: /api/verification

// Verificación Facial e Identidad Biométrica
router.use('/identity', identityRoutes); // Ruta final: /api/identity

// Vitrina Pública de Talento y Vacantes (controlado por studentShowcaseEnabled)
router.use('/marketplace', requireShowcase, marketplaceRoutes); // Ruta final: /api/marketplace

console.log('✅ Publientis routes registradas exitosamente.');
console.log('🛒 Productos, Carrito y Órdenes disponibles');
console.log('🎓 Academic module routes disponibles');
console.log('💼 Vinculación laboral (Jobs + Applications) disponible');
console.log('📚 Programas académicos y perfiles pedagógicos disponibles');
console.log('💎 Suscripciones PRO para organizaciones disponibles');
console.log('💬 Chat peer-to-peer disponible');
console.log('👥 Sistema de amigos disponible');
console.log('🔔 Sistema de notificaciones persistentes disponible');
console.log('⭐ Sistema de favoritos/candidatos guardados disponible');
console.log('📊 Estadísticas de empleabilidad disponible');
console.log('📄 Generador automático de CV pedagógico disponible');
console.log('⭐ Sistema de evaluaciones post-práctica disponible');

module.exports = router;
