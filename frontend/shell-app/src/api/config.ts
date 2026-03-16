/**
 * Configuración centralizada de URLs de los microservicios.
 * Si cambia un puerto solo se modifica aquí.
 */
export const API = {
  AUTH:     'http://localhost:3001/api',
  CLIENTES: 'http://localhost:3002/api',
  PRODUCTOS:'http://localhost:3003/api',
  BODEGAS:  'http://localhost:3004/api',
  ENVIOS:   'http://localhost:3005/api',
};

/** Genera los headers con el token JWT para requests autenticados */
export const headersAuth = (): HeadersInit => ({
  'Content-Type':  'application/json',
  'Authorization': `Bearer ${localStorage.getItem('lg_token') ?? ''}`,
});