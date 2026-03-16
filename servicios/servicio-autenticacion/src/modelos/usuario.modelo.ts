/**
 * Modelos del dominio de Usuarios.
 * Las interfaces definen la "forma" de los datos que manejamos.
 * TypeScript nos avisa si intentamos usar un campo que no existe.
 */

// Representa un usuario tal como esta guardado en la base de datos
export interface Usuario {
  id_usuario:      number;
  nombre_usuario:  string;
  correo:          string;
  contrasena_hash: string;
  rol:             'admin' | 'operador';
  activo:          boolean;
  fecha_creacion:  Date;
}

// Solo los campos necesarios para hacer login
export interface LoginDTO {
  correo:     string;
  contrasena: string;
}

// Campos para registrar un usuario nuevo
export interface RegistroDTO {
  nombre_usuario: string;
  correo:         string;
  contrasena:     string;
  rol?:           'admin' | 'operador'; // El ? significa que es opcional
}

// Lo que guardamos dentro del token JWT
// NUNCA incluir la contrasena aqui
export interface JwtPayload {
  id_usuario:     number;
  nombre_usuario: string;
  correo:         string;
  rol:            string;
}