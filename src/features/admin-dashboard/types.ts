/** Mensaje recibido por el formulario de contacto. */
export interface ContactMessage {
  id: string;
  created_at: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
}
