/**
 * Configuración centralizada de variables de entorno para el cliente Vite.
 *
 * El PIN administrativo es únicamente un mecanismo transitorio para esta etapa
 * previa a la autenticación real con servidor; no representa una medida de seguridad.
 */
export const appConfig = {
  adminPin: String(import.meta.env.VITE_ADMIN_PIN || '1234'),
  menuEndpoint: import.meta.env.VITE_MENU_ENDPOINT || '',
  menuSourceUrl: '/menu.json',
}
