// Roles que una persona puede elegir por sí misma al registrarse.
// Los roles de coordinación o administración solo los asigna un administrador.
const SELF_SERVICE_ROLES = ['STUDENT', 'ORGANIZATION'];
const REVIEWED_ROLES = ['FACULTY', 'DOCENTE'];

/**
 * Traduce el rol pedido en el registro a los datos que se guardan.
 * Un rol de coordinación queda como VISITOR, sin permisos, con la solicitud anotada.
 */
function resolveSignupRole(requested) {
  if (SELF_SERVICE_ROLES.includes(requested)) {
    return { role: requested, pendingRole: null };
  }
  if (REVIEWED_ROLES.includes(requested)) {
    return { role: 'VISITOR', pendingRole: requested };
  }
  return { role: 'STUDENT', pendingRole: null };
}

module.exports = { resolveSignupRole };
