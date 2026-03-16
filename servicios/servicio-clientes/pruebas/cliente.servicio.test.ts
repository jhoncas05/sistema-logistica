/**
 * Tests del ClienteServicio.
 * Verificamos la generación de IDs y las validaciones de negocio.
 * Los tests usan mocks — no necesitan BD real para correr.
 */
import { ClienteServicio }    from '../src/servicios/cliente.servicio';
import { ClienteRepositorio } from '../src/repositorios/cliente.repositorio';
import { jest } from '@jest/globals';

jest.mock('../src/repositorios/cliente.repositorio');

const MockRepo = ClienteRepositorio as jest.MockedClass<typeof ClienteRepositorio>;

// Datos de ejemplo reutilizables en todos los tests
const datosCliente = {
  razon_social:     'Comercializadora del Caribe S.A.S',
  tipo_documento:   'NIT'        as const,
  numero_documento: '900123456',
  tipo_cliente:     'terrestre'  as const,
  telefono:         '3001234567',
  correo:           'contacto@empresa.com',
  direccion:        'Carrera 69a #28-15',
  ciudad:           'Barranquilla',
  departamento:     'Atlantico',
};

describe('ClienteServicio', () => {
  let servicio:  ClienteServicio;
  let mockRepo: jest.Mocked<ClienteRepositorio>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = new MockRepo() as jest.Mocked<ClienteRepositorio>;
    servicio  = new ClienteServicio(mockRepo);
  });

  describe('crear()', () => {

    it('genera ID CL-001 cuando no hay clientes previos', async () => {
      mockRepo.existePorDocumento.mockResolvedValue(false);
      mockRepo.obtenerUltimoId.mockResolvedValue(null);
      mockRepo.crear.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crear(datosCliente);

      expect(resultado.id_cliente).toBe('CL-001');
    });

    it('genera ID CL-004 cuando el último fue CL-003', async () => {
      mockRepo.existePorDocumento.mockResolvedValue(false);
      mockRepo.obtenerUltimoId.mockResolvedValue('CL-003');
      mockRepo.crear.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crear(datosCliente);

      expect(resultado.id_cliente).toBe('CL-004');
    });

    it('lanza error si el número de documento ya está registrado', async () => {
      mockRepo.existePorDocumento.mockResolvedValue(true);

      await expect(servicio.crear(datosCliente))
        .rejects.toThrow('Ya existe un cliente registrado con el documento');
    });
  });

  describe('obtenerPorId()', () => {

    it('retorna el cliente si existe', async () => {
      mockRepo.buscarPorId.mockResolvedValue({
        ...datosCliente,
        id_cliente: 'CL-001',
        activo: true,
        fecha_creacion: new Date(),
      });

      const resultado = await servicio.obtenerPorId('CL-001');

      expect(resultado.id_cliente).toBe('CL-001');
    });

    it('lanza error si el cliente no existe', async () => {
      mockRepo.buscarPorId.mockResolvedValue(null);

      await expect(servicio.obtenerPorId('CL-999'))
        .rejects.toThrow('Cliente CL-999 no encontrado');
    });
  });

  describe('eliminar()', () => {

    it('lanza error si intenta eliminar un cliente que no existe', async () => {
      mockRepo.buscarPorId.mockResolvedValue(null);

      await expect(servicio.eliminar('CL-999'))
        .rejects.toThrow('no encontrado');
    });
  });
});