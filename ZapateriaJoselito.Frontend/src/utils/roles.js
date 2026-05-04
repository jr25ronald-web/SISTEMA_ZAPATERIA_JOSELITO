/** Roles reconocidos como administrador (mayúsculas/minúsculas indistintas). */
export function esRolAdmin(rol) {
  if (rol == null || typeof rol !== 'string') return false;
  const r = rol.trim().toLowerCase();
  return r === 'admin' || r === 'administrador';
}

/** Unifica rol en sesión (útil si la BD tenía "admin" o sesiones viejas en localStorage). */
export function normalizarRolSesion(usuario) {
  if (!usuario || typeof usuario !== 'object') return usuario;
  const out = { ...usuario };
  if (esRolAdmin(out.rol)) out.rol = 'Admin';
  else if ((out.rol || '').trim().toLowerCase() === 'cliente') out.rol = 'Cliente';
  return out;
}
