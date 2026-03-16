/**
 * Tests del BodegaServicio.
 * Verificamos generación de IDs BOD-XXX y PRT-XXX.
 */
import { BodegaServicio }    from '../src/servicios/bodega.servicio';
import { BodegaRepositorio } from '../src/repositorios/bodega.repositorio';

jest.mock('../src/repositorios/bodega.repositorio');

const MockRepo = BodegaRepositorio as jest.MockedClass<typeof BodegaRepositorio>;

const datosBodega = {
  direccion:    'Carrera 67a #32-45',
  ciudad:       'Barranquilla',
  departamento: 'Atlantico',
  tarifa_base:  80000,
  dias_entrega: 1,
};

const datosPuerto = {
  direccion:    'Carrera 101b #22-43',
  ciudad:       'Cartagena',
  departamento: 'Bolivar',
  tarifa_base:  200000,
  dias_entrega: 5,
};

describe('BodegaServicio', () => {
  let servicio:  BodegaServicio;
  let mockRepo: jest.Mocked<BodegaRepositorio>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = new MockRepo() as jest.Mocked<BodegaRepositorio>;
    servicio  = new BodegaServicio(mockRepo);
  });

  // ==================== BODEGAS ====================
  describe('crearBodega()', () => {

    it('genera ID BOD-001 cuando no hay bodegas previas', async () => {
      mockRepo.obtenerUltimoIdBodega.mockResolvedValue(null);
      mockRepo.crearBodega.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearBodega(datosBodega);
      expect(resultado.id_bodega).toBe('BOD-001');
    });

    it('genera ID BOD-004 cuando el último fue BOD-003', async () => {
      mockRepo.obtenerUltimoIdBodega.mockResolvedValue('BOD-003');
      mockRepo.crearBodega.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearBodega(datosBodega);
      expect(resultado.id_bodega).toBe('BOD-004');
    });

    it('lanza error si la bodega no existe al buscar', async () => {
      mockRepo.buscarBodegaPorId.mockResolvedValue(null);

      await expect(servicio.obtenerBodegaPorId('BOD-999'))
        .rejects.toThrow('Bodega BOD-999 no encontrada');
    });
  });

  // ==================== PUERTOS ====================
  describe('crearPuerto()', () => {

    it('genera ID PRT-001 cuando no hay puertos previos', async () => {
      mockRepo.obtenerUltimoIdPuerto.mockResolvedValue(null);
      mockRepo.crearPuerto.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearPuerto(datosPuerto);
      expect(resultado.id_puerto).toBe('PRT-001');
    });

    it('genera ID PRT-003 cuando el último fue PRT-002', async () => {
      mockRepo.obtenerUltimoIdPuerto.mockResolvedValue('PRT-002');
      mockRepo.crearPuerto.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearPuerto(datosPuerto);
      expect(resultado.id_puerto).toBe('PRT-003');
    });

    it('lanza error si el puerto no existe al buscar', async () => {
      mockRepo.buscarPuertoPorId.mockResolvedValue(null);

      await expect(servicio.obtenerPuertoPorId('PRT-999'))
        .rejects.toThrow('Puerto PRT-999 no encontrado');
    });
  });
});