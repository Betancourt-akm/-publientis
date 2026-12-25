// La base guarda el portafolio como cv/lessonPlans/certificates/projects.
// La web lo lee como cv (enlace), planesAula, certificados y proyectos.
function serializePortfolio(portfolio) {
  const p = portfolio?.toObject ? portfolio.toObject() : portfolio || {};
  return {
    cv: (p.cv || []).at(-1)?.url || null,
    planesAula: p.lessonPlans || [],
    certificados: (p.certificates || []).map(({ issuingOrganization, dateIssued, ...item }) => ({
      ...item,
      institution: issuingOrganization || '',
      issueDate: dateIssued || null
    })),
    proyectos: p.projects || []
  };
}

module.exports = { serializePortfolio };
