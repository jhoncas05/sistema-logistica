/**
 * Servicio de Autenticacion.
 * Aqui vive TODA la logica de negocio de auth.
 * No sabe nada de HTTP (eso es responsabilidad del controlador).
 * No sabe nada de SQL (eso es responsabilidad del repositorio).
 * Principio S de SOLID: una sola responsabilidad.
 */
import bcrypt from 'bcryptjs';
import { UsuarioRepositorio } from '../repositorios/usuario.repositorio';
import { generarToken }       from '../utilidades/jwt.util';
import { LoginDTO, RegistroDTO } from '../modelos/usuario.modelo';

// 10 rondas es el estandar recomendado para bcrypt
// Mas rondas = mas seguro pero mas lento
const RONDAS_SALT = 10;

export class AutenticacionServicio {

  // Inyeccion de dependencias: el repositorio se pasa desde afuera
  // Esto permite que en los tests usemos un repositorio "falso" (mock)
  // sin necesidad de una base de datos real
  constructor(private readonly repositorio: UsuarioRepositorio) {}

  /**
   * Proceso de login:
   * 1. Buscar usuario por correo
   * 2. Comparar contrasena con el hash guardado
   * 3. Generar y retornar token JWT
   */
  async login(datos: LoginDTO): Promise<{ token: string; usuario: object }> {
    // Paso 1: buscar el usuario
    const usuario = await this.repositorio.buscarPorCorreo(datos.correo);

    // Usamos el mismo mensaje para "usuario no existe" y "contrasena incorrecta"
    // Esto evita que alguien descubra que correos estan registrados en el sistema
    if (!usuario) throw new Error('Credenciales invalidas');

    // Paso 2: verificar contrasena contra el hash guardado en BD
    const contrasenaCorrecta = await bcrypt.compare(datos.contrasena, usuario.contrasena_hash);
    if (!contrasenaCorrecta) throw new Error('Credenciales invalidas');

    // Paso 3: generar token con datos del usuario (sin contrasena)
    const token = generarToken({
      id_usuario:     usuario.id_usuario,
      nombre_usuario: usuario.nombre_usuario,
      correo:         usuario.correo,
      rol:            usuario.rol,
    });

    return {
      token,
      usuario: {
        id_usuario:     usuario.id_usuario,
        nombre_usuario: usuario.nombre_usuario,
        correo:         usuario.correo,
        rol:            usuario.rol,
      },
    };
  }

  /**
   * Proceso de registro:
   * 1. Verificar que el correo no este registrado
   * 2. Hashear la contrasena
   * 3. Guardar en base de datos
   */
  async registrar(datos: RegistroDTO): Promise<{ id_usuario: number }> {
    // Verificar unicidad del correo
    const existe = await this.repositorio.existePorCorreo(datos.correo);
    if (existe) throw new Error('Ya existe una cuenta registrada con ese correo electronico');

    // Hashear la contrasena - NUNCA guardar en texto plano
    const contrasena_hash = await bcrypt.hash(datos.contrasena, RONDAS_SALT);

    const id_usuario = await this.repositorio.crear({
      nombre_usuario: datos.nombre_usuario,
      correo:         datos.correo,
      rol:            datos.rol,
      contrasena_hash,
    });

    return { id_usuario };
  }
}