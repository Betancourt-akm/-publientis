// Taxonomía compartida del ecosistema educativo colombiano y antioqueño

export const CAREER_STAGE_OPTIONS = [
  { value: 'practicante_curso', label: 'Practicante en curso (5.º–8.º sem.)', shortLabel: 'Practicante (5.º–8.º)' },
  { value: 'tesista', label: 'Tesista (9.º–10.º sem. / trabajo de grado)', shortLabel: 'Tesista (9.º–10.º)' },
  { value: 'egresado_joven', label: 'Egresado joven (0–3 años)', shortLabel: 'Egresado (0–3 años)' }
];

export const CAREER_STAGE_LABELS = CAREER_STAGE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

export const CAREER_STAGE_SHORT = CAREER_STAGE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.shortLabel;
  return acc;
}, {});

export const ENTITY_TYPE_OPTIONS = [
  { value: 'colegio_privado', label: 'Colegio Privado' },
  { value: 'jardin_cdi', label: 'Jardín Infantil / CDI' },
  { value: 'instituto_idiomas_academia', label: 'Instituto de Idiomas / Academia' },
  { value: 'preuniversitario', label: 'Preuniversitario' },
  { value: 'caja_compensacion_edtech', label: 'Caja de Compensación / EdTech' },
  { value: 'empresa', label: 'Empresa / Entidad Aliada' }
];

export const ENTITY_TYPE_LABELS = ENTITY_TYPE_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

// Catálogo inicial de universidades de Educación en Antioquia (extensible a otras regiones)
export const EDU_UNIVERSITY_OPTIONS = [
  { value: 'udea', label: 'Universidad de Antioquia (UdeA)', shortLabel: 'UdeA', region: 'Antioquia' },
  { value: 'upb', label: 'Universidad Pontificia Bolivariana (UPB)', shortLabel: 'UPB', region: 'Antioquia' },
  { value: 'usb_medellin', label: 'Universidad de San Buenaventura (Medellín)', shortLabel: 'USB Medellín', region: 'Antioquia' },
  { value: 'unal_medellin', label: 'Universidad Nacional de Colombia — Sede Medellín', shortLabel: 'UNAL Medellín', region: 'Antioquia' }
];

export const EDU_UNIVERSITY_LABELS = EDU_UNIVERSITY_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.label;
  return acc;
}, {});

export const EDU_UNIVERSITY_SHORT = EDU_UNIVERSITY_OPTIONS.reduce((acc, item) => {
  acc[item.value] = item.shortLabel;
  return acc;
}, {});
