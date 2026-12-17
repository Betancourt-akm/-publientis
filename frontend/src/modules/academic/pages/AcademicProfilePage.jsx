import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Context } from '../../../context';
import academicApi from '../services/academicApi';
import axiosInstance from '../../../utils/axiosInstance';
import { openChatWith } from '../../../components/chat/GlobalChatManager';
import PublicationCard from '../components/PublicationCard';
import {
  FaUserGraduate, FaBuilding, FaChalkboardTeacher, FaCheckCircle,
  FaBriefcase, FaFileAlt, FaEdit, FaLinkedin, FaGlobe, FaGithub, FaTwitter,
  FaMapMarkerAlt, FaUniversity, FaBookOpen, FaArrowLeft,
  FaGraduationCap, FaLanguage, FaPlane, FaHome, FaClock,
  FaFilePdf, FaUserCog, FaUserPlus, FaUserCheck, FaCommentDots, FaSpinner,
  FaBook, FaFlask, FaChalkboard, FaNewspaper
} from 'react-icons/fa';

const ROLE_LABEL = {
  STUDENT:      { label: 'Egresado / Estudiante', icon: FaUserGraduate, color: 'bg-blue-100 text-blue-800' },
  USER:         { label: 'Egresado / Estudiante', icon: FaUserGraduate, color: 'bg-blue-100 text-blue-800' },
  ORGANIZATION: { label: 'Empresa / Institución', icon: FaBuilding,     color: 'bg-green-100 text-green-800' },
  FACULTY:      { label: 'Docente / Facultad',    icon: FaChalkboardTeacher, color: 'bg-purple-100 text-purple-800' },
  DOCENTE:      { label: 'Docente / Facultad',    icon: FaChalkboardTeacher, color: 'bg-purple-100 text-purple-800' },
  ADMIN:        { label: 'Administrador',          icon: FaUserGraduate, color: 'bg-gray-100 text-gray-800' },
};

const AcademicProfilePage = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user: currentUser } = useContext(Context);
  const isOwnProfile = currentUser?._id === userId || currentUser?.id === userId;

  const [profile, setProfile] = useState(null);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('sobre');
  const [friendshipStatus, setFriendshipStatus] = useState('none'); // none | pending | accepted
  const [friendshipId, setFriendshipId] = useState(null);
  const [friendLoading, setFriendLoading] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchPublications();
    if (currentUser?._id && !isOwnProfile) fetchFriendshipStatus();
  }, [userId]);

  const fetchFriendshipStatus = async () => {
    try {
      // Check friends list first
      const listRes = await axiosInstance.get('/friends/list');
      if (listRes.data.success) {
        const isFriend = listRes.data.data.find(f => f._id?.toString() === userId);
        if (isFriend) {
          setFriendshipStatus('accepted');
          setFriendshipId(isFriend.friendshipId);
          return;
        }
      }
      // Check via status endpoint (search by partial id to get friendship status)
      const statusRes = await axiosInstance.get(`/friends/status/${userId}`);
      if (statusRes.data.success && statusRes.data.data) {
        setFriendshipStatus(statusRes.data.data.status || 'none');
        setFriendshipId(statusRes.data.data.friendshipId);
      }
    } catch {}
  };

  const handleSendRequest = async () => {
    setFriendLoading(true);
    try {
      await axiosInstance.post(`/friends/request/${userId}`);
      setFriendshipStatus('pending');
    } catch {}
    setFriendLoading(false);
  };

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const endpoint = academicApi.getProfileByUserId(userId);
      const res = await fetch(endpoint.url, { method: endpoint.method, credentials: 'include' });
      const data = await res.json();
      if (data.success) setProfile(data.data);
      else setError(data.message || 'No se pudo cargar el perfil');
    } catch (err) {
      setError('Error de conexión');
    } finally {
      setLoading(false);
    }
  };

  const fetchPublications = async () => {
    try {
      const res = await fetch(
        `${academicApi.getPublicationFeed.url}?authorId=${userId}&status=APPROVED`,
        { credentials: 'include' }
      );
      const data = await res.json();
      if (data.success) setPublications(data.data || []);
    } catch { /* silencioso */ }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
        <div className="bg-white rounded-2xl shadow p-8 max-w-md w-full text-center">
          <FaUserGraduate className="text-5xl text-gray-300 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Perfil no disponible</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button onClick={() => navigate(-1)} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors">
            Volver
          </button>
        </div>
      </div>
    );
  }

  const pUser   = profile?.userId || {};
  const role    = pUser.role || 'STUDENT';
  const roleInfo = ROLE_LABEL[role] || ROLE_LABEL.STUDENT;
  const RoleIcon = roleInfo.icon;
  const avatar   = profile?.photo || pUser.profilePic;
  const cl = pUser?.verificationChecklist || {};
  const hasFullChecklist = Boolean(
    cl.academicSupportVerified && cl.backgroundCheckVerified && cl.childProtectionCheckVerified
  );
  const isVerified = pUser?.profileStatus === 'verified' || hasFullChecklist;
  const verifiedCriteria = [
    cl.academicSupportVerified && 'Soporte académico verificado',
    cl.backgroundCheckVerified && 'Antecedentes verificados',
    cl.childProtectionCheckVerified && 'Certificado Ley 1918 de 2018'
  ].filter(Boolean);
  const recurrentAvail = pUser?.availability || {};
  const recurrentAvailLabels = [
    recurrentAvail.availableForSubstitutions && 'Suplencias académicas (24h)',
    recurrentAvail.availableForTutoring && 'Tutorías / clases particulares',
    recurrentAvail.availableForHourly && 'Horas cátedra / media jornada'
  ].filter(Boolean);
  const STAGE_MAP = {
    practicante_curso: 'Practicante en curso (5.º–8.º sem.)',
    tesista: 'Tesista (9.º–10.º sem. / trabajo de grado)',
    egresado_joven: 'Egresado joven (0–3 años)'
  };
  const careerStageLabel = STAGE_MAP[pUser?.careerStage] || '';
  const practiceHours = Number(pUser?.practiceHours || 0);
  const emphasis   = pUser.pedagogicalEmphasis || [];
  const skills     = profile?.skills || [];
  const languages  = profile?.languages || [];
  const practices  = profile?.practices || [];
  const certs      = profile?.certifications || [];
  const education  = profile?.educationHistory || [];
  const isDocente  = ['FACULTY', 'DOCENTE'].includes(role);
  const teaching   = profile?.teaching || {};
  const subjects   = teaching.subjects || [];
  const researchProjects = teaching.researchProjects || [];
  const journalPubs = teaching.journalPublications || [];
  const books      = teaching.books || [];
  const trajectory = teaching.trajectory || [];
  const isEmpty    = !profile?.bio && !profile?.headline && skills.length === 0 && practices.length === 0 && certs.length === 0 && publications.length === 0 && education.length === 0;

  const AVAIL_LABEL = {
    immediate:     { label: 'Disponibilidad inmediata', color: 'bg-green-100 text-green-800' },
    '1_month':     { label: 'Disponible en 1 mes',      color: 'bg-yellow-100 text-yellow-800' },
    '3_months':    { label: 'Disponible en 3 meses',    color: 'bg-orange-100 text-orange-800' },
    not_available: { label: 'No disponible',            color: 'bg-gray-100 text-gray-600' },
  };

  const LANG_LEVEL = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado', nativo: 'Nativo' };

  const baseTabs = [
    { id: 'sobre',        label: 'Sobre mí' },
    { id: 'formacion',    label: `Formación (${education.length})` },
    { id: 'experiencia',  label: isDocente ? `Trayectoria (${trajectory.length})` : `Experiencia (${practices.length})` },
    { id: 'certificaciones', label: `Certificaciones (${certs.length})` },
    { id: 'publicaciones',   label: `Publicaciones (${publications.length})` },
  ];

  const docenteTabs = isDocente ? [
    { id: 'docencia',       label: `Docencia (${subjects.length})` },
    { id: 'investigacion',  label: `Investigación (${researchProjects.length + journalPubs.length + books.length})` },
  ] : [];

  const tabs = [...baseTabs, ...docenteTabs];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Banner */}
      <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-700 relative">
        <button onClick={() => navigate(-1)} className="absolute top-4 left-4 flex items-center gap-2 text-white/80 hover:text-white text-sm transition-colors">
          <FaArrowLeft /> Volver
        </button>
        {isOwnProfile ? (
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <Link to="/perfil" className="flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white text-sm px-3 py-2 rounded-lg transition-colors">
              <FaUserCog /> Mi cuenta
            </Link>
            <Link to="/academic/edit-profile" className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-lg transition-colors">
              <FaEdit /> Editar perfil
            </Link>
          </div>
        ) : currentUser?._id && (
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {friendshipStatus === 'accepted' ? (
              <>
                <button
                  onClick={() => openChatWith({ _id: userId, name: pUser.name, profilePic: avatar })}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-lg transition-colors"
                >
                  <FaCommentDots /> Mensaje
                </button>
                <span className="flex items-center gap-2 bg-white/15 text-white text-sm px-4 py-2 rounded-lg">
                  <FaUserCheck /> Amigos
                </span>
              </>
            ) : friendshipStatus === 'pending' ? (
              <span className="flex items-center gap-2 bg-white/15 text-white/80 text-sm px-4 py-2 rounded-lg">
                <FaClock /> Solicitud enviada
              </span>
            ) : (
              <button
                onClick={handleSendRequest}
                disabled={friendLoading}
                className="flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white text-sm px-4 py-2 rounded-lg transition-colors disabled:opacity-50"
              >
                {friendLoading ? <FaSpinner className="animate-spin" /> : <FaUserPlus />}
                Agregar amigo
              </button>
            )}
          </div>
        )}
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Card de cabecera */}
        <div className="bg-white rounded-2xl shadow-sm -mt-16 mb-6 p-6">
          <div className="flex flex-col sm:flex-row gap-5">
            {/* Avatar */}
            <div className="relative shrink-0">
              {avatar ? (
                <img src={avatar} alt={pUser.name} className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-lg" onError={e => { e.target.src = '/default-avatar.png'; }} />
              ) : (
                <div className="w-28 h-28 rounded-2xl border-4 border-white shadow-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-4xl font-bold">
                  {pUser.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
              )}
              {isVerified && (
                <span className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-1">
                  <FaCheckCircle className="text-xs" />
                </span>
              )}
            </div>

            {/* Info principal */}
            <div className="flex-1 min-w-0">
              {isVerified && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', background: '#dcfce7', color: '#166534', padding: '3px 10px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700 }}>
                    <FaCheckCircle /> Sello de Perfil Verificado
                  </span>
                  {verifiedCriteria.map((label) => (
                    <span key={label} style={{ background: '#f0fdf4', color: '#15803d', border: '1px solid #bbf7d0', padding: '2px 8px', borderRadius: '6px', fontSize: '0.72rem', fontWeight: 600 }}>
                      ✓ {label}
                    </span>
                  ))}
                </div>
              )}
              {(careerStageLabel || practiceHours > 0) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  {careerStageLabel && (
                    <span style={{ background: '#dbeafe', color: '#1e40af', padding: '3px 10px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 700 }}>
                      {careerStageLabel}
                    </span>
                  )}
                  {practiceHours > 0 && (
                    <span style={{ background: '#f3e8ff', color: '#6b21a8', padding: '3px 10px', borderRadius: '999px', fontSize: '0.76rem', fontWeight: 700 }}>
                      ⏱ {practiceHours} horas de práctica en aula
                    </span>
                  )}
                </div>
              )}
              {recurrentAvailLabels.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  {recurrentAvailLabels.map((item) => (
                    <span key={item} style={{ background: '#fef3c7', color: '#92400e', padding: '2px 9px', borderRadius: '999px', fontSize: '0.74rem', fontWeight: 700 }}>
                      ⚡ {item}
                    </span>
                  ))}
                  {recurrentAvail.scheduleNotes && (
                    <span style={{ fontSize: '0.76rem', color: '#475569' }}>
                      · {recurrentAvail.scheduleNotes}
                    </span>
                  )}
                </div>
              )}
              <div className="flex flex-wrap items-start gap-2 mb-1">
                <h1 className="text-2xl font-bold text-gray-900">{pUser.name || 'Usuario'}</h1>
                {isVerified && (
                  <span className="flex items-center gap-1 text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium mt-1">
                    <FaCheckCircle /> Verificado
                  </span>
                )}
              </div>

              {/* Headline */}
              {profile?.headline && (
                <p className="text-base text-gray-700 font-medium mb-2">{profile.headline}</p>
              )}

              <div className="flex flex-wrap gap-2 mb-2">
                <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full font-medium ${roleInfo.color}`}>
                  <RoleIcon /> {roleInfo.label}
                </span>
                {profile?.availability && AVAIL_LABEL[profile.availability] && (
                  <span className={`inline-flex items-center gap-1 text-xs px-3 py-1 rounded-full font-medium ${AVAIL_LABEL[profile.availability].color}`}>
                    <FaClock /> {AVAIL_LABEL[profile.availability].label}
                  </span>
                )}
              </div>

              {/* Ubicación */}
              {(profile?.location?.city || profile?.location?.country) && (
                <p className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <FaMapMarkerAlt className="text-red-400 shrink-0" />
                  {[profile.location.city, profile.location.country].filter(Boolean).join(', ')}
                </p>
              )}

              {(profile?.university || pUser.facultyRef?.name) && (
                <p className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <FaUniversity className="text-indigo-400 shrink-0" />
                  <span>
                    {profile?.university || ''}
                    {profile?.faculty || pUser.facultyRef?.name ? ` — ${profile?.faculty || pUser.facultyRef?.name}` : ''}
                  </span>
                </p>
              )}

              {pUser.academicProgramRef?.name && (
                <p className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                  <FaBookOpen className="text-blue-400 shrink-0" />
                  {pUser.academicProgramRef.name}
                </p>
              )}

              {/* Movilidad */}
              <div className="flex flex-wrap gap-2 mt-2">
                {profile?.willingToTravel && (
                  <span className="inline-flex items-center gap-1 text-xs bg-sky-50 text-sky-700 px-2 py-0.5 rounded-full">
                    <FaPlane /> Dispuesto a viajar
                  </span>
                )}
                {profile?.willingToRelocate && (
                  <span className="inline-flex items-center gap-1 text-xs bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full">
                    <FaHome /> Abierto a reubicarse
                  </span>
                )}
              </div>

              {/* Énfasis pedagógico */}
              {emphasis.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2">
                  {emphasis.map((em, i) => (
                    <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-full font-medium">{em}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Stats rápidos */}
            <div className="flex sm:flex-col gap-4 sm:gap-2 shrink-0 text-center">
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{education.length}</p>
                <p className="text-xs text-gray-500">Formación</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{practices.length}</p>
                <p className="text-xs text-gray-500">Experiencia</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{certs.length}</p>
                <p className="text-xs text-gray-500">Certs.</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-gray-900">{publications.length}</p>
                <p className="text-xs text-gray-500">Publs.</p>
              </div>
            </div>
          </div>

          {/* Links sociales + CV */}
          {(profile?.socialLinks?.linkedin || profile?.socialLinks?.github || profile?.socialLinks?.portfolio || profile?.socialLinks?.twitter || profile?.cvUrl) && (
            <div className="flex flex-wrap gap-4 mt-4 pt-4 border-t border-gray-100">
              {profile.socialLinks?.linkedin && (
                <a href={profile.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue-700 hover:text-blue-900 text-sm font-medium">
                  <FaLinkedin /> LinkedIn
                </a>
              )}
              {profile.socialLinks?.github && (
                <a href={profile.socialLinks.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-800 hover:text-black text-sm font-medium">
                  <FaGithub /> GitHub
                </a>
              )}
              {profile.socialLinks?.portfolio && (
                <a href={profile.socialLinks.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 text-sm font-medium">
                  <FaGlobe /> Portafolio
                </a>
              )}
              {profile.socialLinks?.twitter && (
                <a href={profile.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sky-500 hover:text-sky-700 text-sm font-medium">
                  <FaTwitter /> Twitter / X
                </a>
              )}
              {profile.cvUrl && (
                <a href={profile.cvUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-red-600 hover:text-red-700 text-sm font-medium">
                  <FaFilePdf /> Ver CV
                </a>
              )}
            </div>
          )}
        </div>

        {/* CTA para completar perfil propio */}
        {isOwnProfile && isEmpty && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-6 flex flex-col sm:flex-row items-center gap-4">
            <FaEdit className="text-3xl text-blue-500 shrink-0" />
            <div className="flex-1 text-center sm:text-left">
              <h3 className="font-semibold text-blue-900">Tu perfil está vacío</h3>
              <p className="text-blue-700 text-sm mt-0.5">Completa tu bio, prácticas y habilidades para aparecer en el marketplace y recibir invitaciones de instituciones.</p>
            </div>
            <Link to="/academic/edit-profile" className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium shrink-0">
              Completar perfil
            </Link>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="flex overflow-x-auto border-b border-gray-100">
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`px-5 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                  activeTab === t.id
                    ? 'border-b-2 border-blue-600 text-blue-600'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="p-6">

            {/* SOBRE MÍ */}
            {activeTab === 'sobre' && (
              <div className="space-y-6">
                {profile?.bio ? (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Acerca de</h3>
                    <p className="text-gray-700 leading-relaxed whitespace-pre-line">{profile.bio}</p>
                  </div>
                ) : isOwnProfile ? (
                  <p className="text-gray-400 italic text-sm">No has añadido una biografía todavía.</p>
                ) : (
                  <p className="text-gray-400 italic text-sm">Este usuario aún no ha completado su biografía.</p>
                )}

                {skills.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-3">Habilidades profesionales</h3>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((s, i) => (
                        <span key={i} className="px-3 py-1 bg-indigo-50 text-indigo-800 rounded-full text-sm font-medium">{s}</span>
                      ))}
                    </div>
                  </div>
                )}

                {languages.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2"><FaLanguage className="text-blue-500" /> Idiomas</h3>
                    <div className="flex flex-wrap gap-2">
                      {languages.map((l, i) => (
                        <span key={i} className="px-3 py-1 bg-sky-50 text-sky-800 rounded-full text-sm font-medium">
                          {l.language}{l.level ? ` · ${LANG_LEVEL[l.level] || l.level}` : ''}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile?.researchLine && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Línea de investigación</h3>
                    <span className="inline-block px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">🔬 {profile.researchLine}</span>
                  </div>
                )}

                {profile?.semillero && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-2">Semillero</h3>
                    <span className="inline-block px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">🌱 {profile.semillero}</span>
                  </div>
                )}
              </div>
            )}

            {/* FORMACIÓN */}
            {activeTab === 'formacion' && (
              <div>
                {education.length > 0 ? (
                  <div className="space-y-4">
                    {education.map((edu, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center shrink-0">
                          <FaGraduationCap className="text-indigo-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900">{edu.degree || 'Título'}{edu.field ? ` en ${edu.field}` : ''}</h4>
                          <p className="text-sm text-gray-600">{edu.institution}</p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {edu.startYear || ''}
                            {' — '}
                            {edu.current ? 'En curso' : edu.endYear || ''}
                          </p>
                          {edu.description && <p className="text-sm text-gray-600 mt-1">{edu.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaGraduationCap className="text-4xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Aún no has añadido tu formación académica.' : 'Sin formación registrada aún.'}
                    </p>
                    {isOwnProfile && (
                      <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir formación →</Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* EXPERIENCIA / TRAYECTORIA */}
            {activeTab === 'experiencia' && (
              <div>
                {isDocente ? (
                  /* Trayectoria docente */
                  trajectory.length > 0 ? (
                    <div className="space-y-4">
                      {trajectory.map((t, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                          <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                            <FaChalkboardTeacher className="text-purple-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900">{t.position || 'Cargo docente'}</h4>
                            <p className="text-sm text-gray-600">{t.institution}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {t.startYear || ''} — {t.current ? 'Presente' : t.endYear || ''}
                            </p>
                            {t.description && <p className="text-sm text-gray-700 mt-2">{t.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FaChalkboardTeacher className="text-4xl text-gray-200 mx-auto mb-3" />
                      <p className="text-gray-500">
                        {isOwnProfile ? 'Aún no has añadido tu trayectoria.' : 'Sin trayectoria registrada.'}
                      </p>
                      {isOwnProfile && (
                        <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir trayectoria →</Link>
                      )}
                    </div>
                  )
                ) : (
                  /* Experiencia estudiantil */
                  practices.length > 0 ? (
                    <div className="space-y-4">
                      {practices.map((p, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-gray-50 rounded-xl">
                          <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                            <FaBriefcase className="text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900">{p.position || 'Práctica / Experiencia'}</h4>
                            <p className="text-sm text-gray-600">{p.company}</p>
                            <p className="text-xs text-gray-400 mt-0.5">
                              {p.startDate ? new Date(p.startDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'short' }) : ''}
                              {' — '}
                              {p.current ? 'Presente' : p.endDate ? new Date(p.endDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'short' }) : ''}
                            </p>
                            {p.description && <p className="text-sm text-gray-700 mt-2">{p.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <FaBriefcase className="text-4xl text-gray-200 mx-auto mb-3" />
                      <p className="text-gray-500">
                        {isOwnProfile ? 'Aún no has añadido experiencias.' : 'Sin experiencia registrada aún.'}
                      </p>
                      {isOwnProfile && (
                        <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir experiencia →</Link>
                      )}
                    </div>
                  )
                )}
              </div>
            )}

            {/* CERTIFICACIONES */}
            {activeTab === 'certificaciones' && (
              <div>
                {certs.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {certs.map((c, i) => (
                      <div key={i} className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition-shadow">
                        <h4 className="font-semibold text-gray-900">{c.name}</h4>
                        <p className="text-sm text-gray-500">{c.issuer}</p>
                        {c.date && <p className="text-xs text-gray-400 mt-1">{new Date(c.date).toLocaleDateString('es-ES')}</p>}
                        {c.credentialUrl && (
                          <a href={c.credentialUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 text-xs hover:underline mt-2 inline-block">Ver credencial →</a>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaFileAlt className="text-4xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Aún no has añadido certificaciones.' : 'Sin certificaciones registradas.'}
                    </p>
                    {isOwnProfile && (
                      <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir certificación →</Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* PUBLICACIONES */}
            {activeTab === 'publicaciones' && (
              <div>
                {publications.length > 0 ? (
                  <div className="space-y-4">
                    {publications.map(pub => (
                      <PublicationCard key={pub._id} publication={pub} showActions={false} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaBookOpen className="text-4xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Aún no has publicado nada en la comunidad.' : 'Sin publicaciones aún.'}
                    </p>
                    {isOwnProfile && (
                      <Link to="/comunidad" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Ir a la comunidad →</Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* DOCENCIA (solo profesores) */}
            {activeTab === 'docencia' && isDocente && (
              <div>
                {/* ORCID / Google Scholar */}
                {(teaching.orcid || teaching.googleScholar || teaching.scopusId) && (
                  <div className="flex flex-wrap gap-3 mb-6">
                    {teaching.orcid && (
                      <a href={`https://orcid.org/${teaching.orcid}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm bg-green-50 text-green-700 px-3 py-1.5 rounded-full hover:bg-green-100 transition-colors font-medium">
                        ORCID: {teaching.orcid}
                      </a>
                    )}
                    {teaching.googleScholar && (
                      <a href={teaching.googleScholar} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors font-medium">
                        Google Scholar
                      </a>
                    )}
                    {teaching.scopusId && (
                      <span className="flex items-center gap-2 text-sm bg-orange-50 text-orange-700 px-3 py-1.5 rounded-full font-medium">
                        Scopus: {teaching.scopusId}
                      </span>
                    )}
                  </div>
                )}

                {subjects.length > 0 ? (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaChalkboard className="text-indigo-500" /> Materias que imparte
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {subjects.map((s, i) => (
                        <div key={i} className="flex items-start gap-3 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                          <FaChalkboard className="text-indigo-500 mt-0.5 shrink-0" />
                          <div>
                            <h4 className="font-semibold text-gray-900 text-sm">{s.name}</h4>
                            {s.program && <p className="text-xs text-gray-600">{s.program}</p>}
                            {s.semester && <p className="text-xs text-gray-500">Semestre: {s.semester}</p>}
                            {s.current && <span className="inline-block mt-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Actual</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <FaChalkboard className="text-4xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Aún no has registrado materias.' : 'Sin materias registradas.'}
                    </p>
                    {isOwnProfile && (
                      <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir materias →</Link>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* INVESTIGACIÓN (solo profesores) */}
            {activeTab === 'investigacion' && isDocente && (
              <div className="space-y-8">
                {/* Proyectos de investigación */}
                {researchProjects.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaFlask className="text-purple-500" /> Proyectos de investigación
                    </h3>
                    <div className="space-y-4">
                      {researchProjects.map((rp, i) => (
                        <div key={i} className="flex gap-4 p-4 bg-purple-50 rounded-xl border border-purple-100">
                          <div className="w-10 h-10 rounded-xl bg-purple-200 flex items-center justify-center shrink-0">
                            <FaFlask className="text-purple-700" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900">{rp.title}</h4>
                            {rp.role && <p className="text-sm text-purple-700 font-medium">{rp.role}</p>}
                            {rp.institution && <p className="text-sm text-gray-600">{rp.institution}</p>}
                            <p className="text-xs text-gray-400 mt-0.5">
                              {rp.startYear || ''} — {rp.current ? 'En curso' : rp.endYear || ''}
                            </p>
                            {rp.fundingSource && <p className="text-xs text-gray-500 mt-1">Financiado por: {rp.fundingSource}</p>}
                            {rp.description && <p className="text-sm text-gray-700 mt-2">{rp.description}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Publicaciones en revistas */}
                {journalPubs.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaNewspaper className="text-blue-500" /> Publicaciones en revistas / bases de datos
                    </h3>
                    <div className="space-y-3">
                      {journalPubs.map((jp, i) => (
                        <div key={i} className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                          <h4 className="font-semibold text-gray-900 text-sm">{jp.title}</h4>
                          <p className="text-sm text-blue-700">{jp.journal}{jp.year ? ` (${jp.year})` : ''}</p>
                          {jp.authors && <p className="text-xs text-gray-600 mt-1">Autores: {jp.authors}</p>}
                          {jp.indexedIn && <p className="text-xs text-gray-500">Indexada en: {jp.indexedIn}</p>}
                          <div className="flex gap-3 mt-2">
                            {jp.doi && (
                              <a href={`https://doi.org/${jp.doi}`} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                                DOI: {jp.doi}
                              </a>
                            )}
                            {jp.url && (
                              <a href={jp.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline">
                                Ver publicación →
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Libros */}
                {books.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <FaBook className="text-amber-600" /> Libros publicados
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {books.map((b, i) => (
                        <div key={i} className="p-4 bg-amber-50 rounded-xl border border-amber-100">
                          <h4 className="font-semibold text-gray-900 text-sm">{b.title}</h4>
                          <p className="text-sm text-amber-800">{b.publisher}{b.year ? ` (${b.year})` : ''}</p>
                          {b.coAuthors && <p className="text-xs text-gray-600 mt-1">Coautores: {b.coAuthors}</p>}
                          {b.isbn && <p className="text-xs text-gray-500">ISBN: {b.isbn}</p>}
                          {b.url && (
                            <a href={b.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline mt-2 inline-block">
                              Ver libro →
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Empty state */}
                {researchProjects.length === 0 && journalPubs.length === 0 && books.length === 0 && (
                  <div className="text-center py-12">
                    <FaFlask className="text-4xl text-gray-200 mx-auto mb-3" />
                    <p className="text-gray-500">
                      {isOwnProfile ? 'Aún no has registrado investigaciones.' : 'Sin investigaciones registradas.'}
                    </p>
                    {isOwnProfile && (
                      <Link to="/academic/edit-profile" className="text-blue-600 text-sm hover:underline mt-2 inline-block">Añadir investigación →</Link>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        <div className="h-10" />
      </div>
    </div>
  );
};

export default AcademicProfilePage;
