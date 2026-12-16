import React, { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import App from '../App';
import ProtectedRoute from '../components/auth/ProtectedRoute';
import ModuleRouteGuard from '../components/auth/ModuleRouteGuard';
import AdminControlPanel from '../pages/admin/AdminControlPanel';
import dashboardRoutes from './dashboardRoutes';
import TalentMarketplace from '../pages/marketplace/TalentMarketplace';
import MatchmakingDashboard from '../pages/dashboards/MatchmakingDashboard';
import FacultyDashboard from '../modules/academic/pages/FacultyDashboard';

// --- LAZY LOAD DE COMPONENTES PUBLIENTIS ---

// Páginas Principales y de Autenticación
const Home = lazy(() => import('../pages/Home.jsx'));
const Login = lazy(() => import('../pages/auth/Login.jsx'));
const SignUp = lazy(() => import('../pages/auth/SignUp.jsx'));
const ForgotPassword = lazy(() => import('../pages/auth/ForgotPassword.jsx'));
const PasswordRecoverySent = lazy(() => import('../pages/auth/PasswordRecoverySent.jsx'));
const PasswordChangedSuccess = lazy(() => import('../pages/auth/PasswordChangedSuccess.jsx'));
const ResetPassword = lazy(() => import('../pages/auth/ResetPassword.jsx'));
const VerifyEmailPage = lazy(() => import('../pages/auth/VerifyEmailPage.jsx'));
const EmailVerification = lazy(() => import('../pages/auth/EmailVerification.jsx'));
const OAuthSuccess = lazy(() => import('../pages/auth/OAuthSuccess.jsx'));
const RoleSelection = lazy(() => import('../pages/auth/RoleSelection.jsx'));
const ChangePassword = lazy(() => import('../pages/auth/ChangePassword.jsx'));

// Páginas de Usuario y Perfil
const Perfil = lazy(() => import('../pages/user/Perfil.jsx'));
const Ubicacion = lazy(() => import('../pages/user/Ubicacion.jsx'));
const Vendedor = lazy(() => import('../pages/vendor/Vendedor.jsx'));

// Páginas de E-commerce
const Productos = lazy(() => import('../pages/product/Productos.jsx'));
const ProductoDetalle = lazy(() => import('../pages/product/ProductoDetalle.jsx'));
const Cart = lazy(() => import('../pages/Cart.jsx'));
const Wishlist = lazy(() => import('../pages/product/Wishlist.jsx'));
const Checkout = lazy(() => import('../pages/payment/Checkout.jsx'));
const MisOrdenes = lazy(() => import('../pages/order/MisOrdenes.jsx'));
const OrdenDetalle = lazy(() => import('../pages/order/OrdenDetalle.jsx'));
const Categorias = lazy(() => import('../pages/product/Categorias.jsx'));

// Páginas de Admin
const ProductosAdmin = lazy(() => import('../pages/admin/ProductosAdmin.jsx'));
const OrdenesAdmin = lazy(() => import('../pages/admin/OrdenesAdmin.jsx'));
const VentasPanel = lazy(() => import('../pages/admin/VentasPanel.jsx'));
const FinancieroPanel = lazy(() => import('../pages/admin/FinancieroPanel.jsx'));
const VendedoresAdmin = lazy(() => import('../pages/admin/VendedoresAdmin.jsx'));
const ChatAdmin = lazy(() => import('../pages/admin/ChatAdmin.jsx'));
const AdminPanel = lazy(() => import('../pages/admin/AdminPanel.jsx'));
const AllUsers = lazy(() => import('../pages/admin/AllUsers.jsx'));
const AdminManualData = lazy(() => import('../pages/admin/AdminManualData'));
const PlatformModulesAdmin = lazy(() => import('../pages/admin/PlatformModulesAdmin.jsx'));
const VerificationChecklistAdmin = lazy(() => import('../pages/admin/VerificationChecklistAdmin.jsx'));
const MyPortfolio = lazy(() => import('../pages/profile/MyPortfolio'));
const UpgradeToPro = lazy(() => import('../pages/subscriptions/UpgradeToPro'));
const Notifications = lazy(() => import('../pages/notifications/Notifications'));
const SavedCandidates = lazy(() => import('../pages/favorites/SavedCandidates'));
const EmployabilityDashboard = lazy(() => import('../modules/faculty/pages/EmployabilityDashboard'));
const MyEvaluations = lazy(() => import('../pages/evaluations/MyEvaluations'));
const OrganizationDashboard = lazy(() => import('../pages/dashboards/OrganizationDashboard'));

// Páginas de Pago
const PaymentSuccess = lazy(() => import('../pages/payment/PaymentSuccess.jsx'));
const PaymentSuccessSimple = lazy(() => import('../pages/payment/PaymentSuccessSimple.jsx')); // PayPal Card
const OrderConfirmation = lazy(() => import('../pages/order/OrderConfirmation.jsx')); // Contra Entrega
const CancelPayment = lazy(() => import('../pages/payment/CancelPayment.jsx'));
const TrackOrder = lazy(() => import('../pages/order/TrackOrder.jsx')); // Tracking Público

// Página de Error
const NotFound = lazy(() => import('../pages/NotFound.jsx'));

// Páginas de Contenido Estático
const Contacto = lazy(() => import('../pages/info/Contacto.jsx'));

// Academic Profile Page (Public)
const AcademicProfilePage = lazy(() => import('../modules/academic/pages/AcademicProfilePage'));

// --- ACADEMIC MODULE (FIS CONNECT) ---
const AcademicFeed = lazy(() => import('../modules/academic/pages/AcademicFeed.jsx'));
const CreatePublication = lazy(() => import('../modules/academic/pages/CreatePublication.jsx'));
const PublicationPage = lazy(() => import('../modules/academic/pages/PublicationPage.jsx'));
const SavedPublications = lazy(() => import('../modules/academic/pages/SavedPublications.jsx'));
const EditProfile = lazy(() => import('../modules/academic/pages/EditProfile.jsx'));
const Friends = lazy(() => import('../pages/Friends.jsx'));

// --- JOBS MODULE (Vinculación Laboral) ---
const JobBoard = lazy(() => import('../modules/jobs/pages/JobBoard.jsx'));
const JobDetail = lazy(() => import('../modules/jobs/pages/JobDetail.jsx'));
const CreateJobOffer = lazy(() => import('../modules/jobs/pages/CreateJobOffer.jsx'));
const MyApplications = lazy(() => import('../modules/jobs/pages/MyApplications.jsx'));
const MyOffers = lazy(() => import('../modules/jobs/pages/MyOffers.jsx'));
const JobApplicants = lazy(() => import('../modules/jobs/pages/JobApplicants.jsx'));
const JobApprovalPanel = lazy(() => import('../modules/jobs/pages/JobApprovalPanel.jsx'));
const EditJobOffer = lazy(() => import('../modules/jobs/pages/EditJobOffer.jsx'));
const OrganizationPublicProfile = lazy(() => import('../pages/organization/OrganizationPublicProfile.jsx'));

// --- CREACIÓN DEL ROUTER ---

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            // Ruta Principal - Marketplace (PÚBLICO - Prioridad 1)
            { path: "", element: <TalentMarketplace /> },
            
            // Comunidad Académica - Feed Social (controlado por socialNetworkEnabled)
            { path: "comunidad", element: <ModuleRouteGuard flag="socialNetworkEnabled"><ProtectedRoute><AcademicFeed /></ProtectedRoute></ModuleRouteGuard> },
            { path: "comunidad/guardados", element: <ModuleRouteGuard flag="socialNetworkEnabled"><ProtectedRoute><SavedPublications /></ProtectedRoute></ModuleRouteGuard> },
            
            // Landing Informativa
            { path: "about", element: <Home /> }, // Landing informativa
            
            // Autenticación
            { path: "login", element: <Login /> },
            { path: "sign-up", element: <SignUp /> },
            { path: "forgot-password", element: <ForgotPassword /> },
            { path: "password-recovery-sent", element: <PasswordRecoverySent /> },
            { path: "password-changed-success", element: <PasswordChangedSuccess /> },
            { path: "reset-password/:token", element: <ResetPassword /> },
            { path: "verify-email/:token", element: <VerifyEmailPage /> },
            { path: "email-verification", element: <EmailVerification /> },
            { path: "oauth-success", element: <OAuthSuccess /> },
            { path: "role-selection", element: <RoleSelection /> },

            // Usuario (Protegido - requiere login)
            { path: "/perfil", element: <ProtectedRoute><Perfil /></ProtectedRoute> },
            { path: "/perfil/portafolio", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute><MyPortfolio /></ProtectedRoute></ModuleRouteGuard> },
            { path: "/notificaciones", element: <ProtectedRoute><Notifications /></ProtectedRoute> },
            { path: "friends", element: <ModuleRouteGuard flag="socialNetworkEnabled"><ProtectedRoute><Friends /></ProtectedRoute></ModuleRouteGuard> },
            { path: "change-password", element: <ProtectedRoute><ChangePassword /></ProtectedRoute> },
            { path: "ubicacion", element: <Ubicacion /> },
            { path: "vendedor", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><Vendedor /></ProtectedRoute></ModuleRouteGuard> },
            
            // E-commerce - Productos (controlado por marketplaceEnabled)
            { path: "productos", element: <ModuleRouteGuard flag="marketplaceEnabled"><Productos /></ModuleRouteGuard> },
            { path: "producto/:id", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProductoDetalle /></ModuleRouteGuard> },
            { path: "categorias", element: <ModuleRouteGuard flag="marketplaceEnabled"><Categorias /></ModuleRouteGuard> },
            { path: "ofertas", element: <ModuleRouteGuard flag="marketplaceEnabled"><Productos /></ModuleRouteGuard> },
            
            // E-commerce - Carrito y Checkout (controlado por marketplaceEnabled)
            { path: "cart", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><Cart /></ProtectedRoute></ModuleRouteGuard> },
            { path: "wishlist", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><Wishlist /></ProtectedRoute></ModuleRouteGuard> },
            { path: "checkout", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><Checkout /></ProtectedRoute></ModuleRouteGuard> },
            
            // E-commerce - Órdenes (controlado por marketplaceEnabled)
            { path: "mis-ordenes", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><MisOrdenes /></ProtectedRoute></ModuleRouteGuard> },
            { path: "orden/:id", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProtectedRoute><OrdenDetalle /></ProtectedRoute></ModuleRouteGuard> },
            
            // Contenido Estático
            { path: "contacto", element: <Contacto /> },

            // Pagos de tienda (controlado por marketplaceEnabled)
            { path: "payment-success", element: <ModuleRouteGuard flag="marketplaceEnabled"><PaymentSuccessSimple /></ModuleRouteGuard> },
            { path: "payment-success-order", element: <ModuleRouteGuard flag="marketplaceEnabled"><PaymentSuccess /></ModuleRouteGuard> },
            { path: "order-confirmation", element: <ModuleRouteGuard flag="marketplaceEnabled"><OrderConfirmation /></ModuleRouteGuard> },
            { path: "cancel-order", element: <ModuleRouteGuard flag="marketplaceEnabled"><CancelPayment /></ModuleRouteGuard> },

            // Tracking Público de tienda (controlado por marketplaceEnabled)
            { path: "track", element: <ModuleRouteGuard flag="marketplaceEnabled"><TrackOrder /></ModuleRouteGuard> },
            { path: "track/:orderNumber", element: <ModuleRouteGuard flag="marketplaceEnabled"><TrackOrder /></ModuleRouteGuard> },

            // Academic Module (FIS Connect - Vitrina estudiantil)
            { path: "academic/profile/:userId", element: <ModuleRouteGuard flag="studentShowcaseEnabled"><AcademicProfilePage /></ModuleRouteGuard> },
            { path: "academic/dashboard", element: <ProtectedRoute><FacultyDashboard /></ProtectedRoute> },
            
            // Suscripciones (discreta - solo organizaciones)
            { path: '/subscriptions/upgrade', element: <ProtectedRoute allowedRoles={["ORGANIZATION"]}><UpgradeToPro /></ProtectedRoute> },
            
            // Dashboard de Organización
            { path: 'organization-dashboard', element: <ProtectedRoute allowedRoles={["ORGANIZATION"]}><OrganizationDashboard /></ProtectedRoute> },

            // Candidatos Guardados (solo organizaciones)
            { path: '/saved-candidates', element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["ORGANIZATION", "ADMIN", "OWNER"]}><SavedCandidates /></ProtectedRoute></ModuleRouteGuard> },
            
            // Dashboard de Empleabilidad (solo Faculty/Admin)
            { path: '/employability-dashboard', element: <ProtectedRoute allowedRoles={["FACULTY", "DOCENTE", "ADMIN", "OWNER"]}><EmployabilityDashboard /></ProtectedRoute> },
            
            // Evaluaciones Post-Práctica
            { path: '/evaluaciones', element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute><MyEvaluations /></ProtectedRoute></ModuleRouteGuard> },
            
            // Panel de Control Admin - Gestión de Vacantes
            { path: '/admin/control-panel', element: <ProtectedRoute allowedRoles={["FACULTY", "DOCENTE", "ADMIN", "OWNER"]}><AdminControlPanel /></ProtectedRoute> },
            
            // Dashboard de Matchmaking (Marketplace)
            { path: '/dashboard/matchmaking', element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["DOCENTE", "FACULTY", "ADMIN", "OWNER"]}><MatchmakingDashboard /></ProtectedRoute></ModuleRouteGuard> },
            
            // Dashboards Adaptativos de Jerarquía Académica
            ...dashboardRoutes,
            
            { path: "academic/edit-profile", element: <ModuleRouteGuard flag="studentShowcaseEnabled"><ProtectedRoute><EditProfile /></ProtectedRoute></ModuleRouteGuard> },
            { path: "academic/create-publication", element: <ModuleRouteGuard flag="studentShowcaseEnabled"><ProtectedRoute><CreatePublication /></ProtectedRoute></ModuleRouteGuard> },
            { path: "academic/publication/:pubId", element: <ModuleRouteGuard flag="studentShowcaseEnabled"><PublicationPage /></ModuleRouteGuard> },

            // Ficha pública de Empresa / Entidad
            { path: "empresa/:id", element: <ModuleRouteGuard flag="studentShowcaseEnabled"><OrganizationPublicProfile /></ModuleRouteGuard> },

            // Vinculación Laboral y Prácticas (Jobs Module)
            { path: "jobs", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><JobBoard /></ModuleRouteGuard> },
            { path: "jobs/create", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["ORGANIZATION", "ADMIN", "OWNER"]}><CreateJobOffer /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/my-offers", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["ORGANIZATION", "ADMIN", "OWNER"]}><MyOffers /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/my-applications", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["STUDENT", "USER", "ADMIN", "OWNER"]}><MyApplications /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/approval", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["FACULTY", "DOCENTE", "ADMIN", "OWNER"]}><JobApprovalPanel /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/:id/edit", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["ORGANIZATION", "ADMIN", "OWNER"]}><EditJobOffer /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/:id/applicants", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><ProtectedRoute allowedRoles={["ORGANIZATION", "ADMIN", "OWNER", "FACULTY", "DOCENTE"]}><JobApplicants /></ProtectedRoute></ModuleRouteGuard> },
            { path: "jobs/:id", element: <ModuleRouteGuard flag="academicAndJobsEnabled"><JobDetail /></ModuleRouteGuard> },

            // Administración
            {
                path: "admin-panel",
                element: <AdminPanel />,
                children: [
                    { index: true, element: <PlatformModulesAdmin /> },
                    { path: "modulos", element: <PlatformModulesAdmin /> },
                    { path: "verificacion", element: <VerificationChecklistAdmin /> },
                    { path: "productos", element: <ModuleRouteGuard flag="marketplaceEnabled"><ProductosAdmin /></ModuleRouteGuard> },
                    { path: "vendedores", element: <ModuleRouteGuard flag="marketplaceEnabled"><VendedoresAdmin /></ModuleRouteGuard> },
                    { path: "ordenes", element: <ModuleRouteGuard flag="marketplaceEnabled"><OrdenesAdmin /></ModuleRouteGuard> },
                    { path: "ventas", element: <ModuleRouteGuard flag="marketplaceEnabled"><VentasPanel /></ModuleRouteGuard> },
                    { path: "financiero", element: <ModuleRouteGuard flag="marketplaceEnabled"><FinancieroPanel /></ModuleRouteGuard> },
                    { path: "chat", element: <ModuleRouteGuard flag="socialNetworkEnabled"><ChatAdmin /></ModuleRouteGuard> },
                    { path: "all-users", element: <AllUsers /> },
                    { path: "manual-data", element: <AdminManualData /> },
                ]
            },

            // Error 404
            { path: "*", element: <NotFound /> }
        ]
    }
]);

export default router;