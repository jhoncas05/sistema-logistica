/**
 * Tests del ProductoServicio.
 * Verificamos la generación de IDs PRDT-XXX y PRDM-XXX.
 */
import { ProductoServicio }    from '../src/servicios/producto.servicio';
import { ProductoRepositorio } from '../src/repositorios/producto.repositorio';

jest.mock('../src/repositorios/producto.repositorio');

const MockRepo = ProductoRepositorio as jest.MockedClass<typeof ProductoRepositorio>;

const datosTerrestre = {
  nombre_producto: 'Televisores',
  descripcion:     'Televisores de 55 pulgadas',
  categoria:       'Electronica',
  tipo_producto:   'Electrodomestico',
};

const datosMaritimo = {
  nombre_producto: 'Ropa',
  descripcion:     'Ropa de todas las tallas',
  categoria:       'Textiles',
  tipo_producto:   'Vestuario',
};

describe('ProductoServicio', () => {
  let servicio:  ProductoServicio;
  let mockRepo: jest.Mocked<ProductoRepositorio>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = new MockRepo() as jest.Mocked<ProductoRepositorio>;
    servicio  = new ProductoServicio(mockRepo);
  });

  // ==================== TERRESTRES ====================
  describe('crearTerrestre()', () => {

    it('genera ID PRDT-001 cuando no hay productos previos', async () => {
      mockRepo.obtenerUltimoIdTerrestre.mockResolvedValue(null);
      mockRepo.crearTerrestre.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearTerrestre(datosTerrestre);
      expect(resultado.id_producto).toBe('PRDT-001');
    });

    it('genera ID PRDT-005 cuando el último fue PRDT-004', async () => {
      mockRepo.obtenerUltimoIdTerrestre.mockResolvedValue('PRDT-004');
      mockRepo.crearTerrestre.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearTerrestre(datosTerrestre);
      expect(resultado.id_producto).toBe('PRDT-005');
    });

    it('lanza error si el producto terrestre no existe al buscar', async () => {
      mockRepo.buscarTerrestrePorId.mockResolvedValue(null);

      await expect(servicio.obtenerTerrestrePorId('PRDT-999'))
        .rejects.toThrow('Producto terrestre PRDT-999 no encontrado');
    });
  });

  // ==================== MARITIMOS ====================
  describe('crearMaritimo()', () => {

    it('genera ID PRDM-001 cuando no hay productos previos', async () => {
      mockRepo.obtenerUltimoIdMaritimo.mockResolvedValue(null);
      mockRepo.crearMaritimo.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearMaritimo(datosMaritimo);
      expect(resultado.id_producto).toBe('PRDM-001');
    });

    it('genera ID PRDM-003 cuando el último fue PRDM-002', async () => {
      mockRepo.obtenerUltimoIdMaritimo.mockResolvedValue('PRDM-002');
      mockRepo.crearMaritimo.mockImplementation(datos =>
        Promise.resolve({ ...datos, activo: true, fecha_creacion: new Date() })
      );

      const resultado = await servicio.crearMaritimo(datosMaritimo);
      expect(resultado.id_producto).toBe('PRDM-003');
    });

    it('lanza error si el producto marítimo no existe al buscar', async () => {
      mockRepo.buscarMaritimoPorId.mockResolvedValue(null);

      await expect(servicio.obtenerMaritimoPorId('PRDM-999'))
        .rejects.toThrow('Producto marítimo PRDM-999 no encontrado');
    });
  });
});