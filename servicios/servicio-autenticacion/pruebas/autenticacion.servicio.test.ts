/**
 * Pruebas unitarias del Servicio de Autenticacion.
 * Usamos Jest + mocks para simular el repositorio.
 * Las pruebas NO necesitan conexion a la base de datos.
 * Cada prueba es independiente y siempre da el mismo resultado.
 */
import bcrypt from 'bcryptjs';
import { AutenticacionServicio } from '../src/servicios/autenticacion.servicio';
import { UsuarioRepositorio }    from '../src/repositorios/usuario.repositorio';
import { jest } from '@jest/globals';

// Reemplazar el repositorio real por una version controlada (mock)
jest.mock('../src/repositorios/usuario.repositorio');

// Reemplazar generarToken para que siempre devuelva el mismo valor en pruebas
jest.mock('../src/utilidades/jwt.util', () => ({
  generarToken: jest.fn(() => 'token_prueba_123'),
}));

const MockRepositorio = UsuarioRepositorio as jest.MockedClass<typeof UsuarioRepositorio>;

describe('AutenticacionServicio', () => {
  let servicio:     AutenticacionServicio;
  let mockRepo:     jest.Mocked<UsuarioRepositorio>;

  // Antes de cada prueba: crear instancias limpias
  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = new MockRepositorio() as jest.Mocked<UsuarioRepositorio>;
    servicio = new AutenticacionServicio(mockRepo);
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PRUEBAS DE LOGIN
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe('login()', () => {

    it('debe retornar token cuando las credenciales son correctas', async () => {
      // Preparar: crear hash de la contrasena "Hola"
      const hash = await bcrypt.hash('Hola', 10);

      // Simular que el repositorio encuentra al usuario admin
      mockRepo.buscarPorCorreo.mockResolvedValue({
        id_usuario:      1,
        nombre_usuario:  'admin',
        correo:          'admin@logistica.com',
        contrasena_hash: hash,
        rol:             'admin',
        activo:          true,
        fecha_creacion:  new Date(),
      });

      // Ejecutar el login
      const resultado = await servicio.login({
        correo:     'admin@logistica.com',
        contrasena: 'Hola',
      });

      // Verificar el resultado
      expect(resultado.token).toBe('token_prueba_123');
      expect((resultado.usuario as any).nombre_usuario).toBe('admin');
    });

    it('debe lanzar error cuando el usuario no existe', async () => {
      // Simular que el repositorio no encuentra nada
      mockRepo.buscarPorCorreo.mockResolvedValue(null);

      await expect(
        servicio.login({ correo: 'noexiste@mail.com', contrasena: 'Hola' })
      ).rejects.toThrow('Credenciales invalidas');
    });

    it('debe lanzar error cuando la contrasena es incorrecta', async () => {
      const hash = await bcrypt.hash('contrasena_correcta', 10);
      mockRepo.buscarPorCorreo.mockResolvedValue({
        id_usuario: 1, nombre_usuario: 'admin',
        correo: 'admin@logistica.com', contrasena_hash: hash,
        rol: 'admin', activo: true, fecha_creacion: new Date(),
      });

      await expect(
        servicio.login({ correo: 'admin@logistica.com', contrasena: 'contrasena_incorrecta' })
      ).rejects.toThrow('Credenciales invalidas');
    });
  });

  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  // PRUEBAS DE REGISTRO
  // ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  describe('registrar()', () => {

    it('debe crear el usuario y retornar su ID', async () => {
      mockRepo.existePorCorreo.mockResolvedValue(false);
      mockRepo.crear.mockResolvedValue(5);

      const resultado = await servicio.registrar({
        nombre_usuario: 'operador1',
        correo:         'op1@logistica.com',
        contrasena:     'pass1234',
      });

      expect(resultado.id_usuario).toBe(5);
      expect(mockRepo.crear).toHaveBeenCalledTimes(1);
    });

    it('debe lanzar error si el correo ya esta registrado', async () => {
      mockRepo.existePorCorreo.mockResolvedValue(true);

      await expect(
        servicio.registrar({
          nombre_usuario: 'nuevo',
          correo:         'existente@logistica.com',
          contrasena:     'pass',
        })
      ).rejects.toThrow('Ya existe');
    });
  });
});