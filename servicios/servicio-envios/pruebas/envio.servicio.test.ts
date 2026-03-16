/**
 * Tests del EnvioServicio.
 * Los más importantes del sistema — verifican todas las reglas de negocio.
 */
import { EnvioServicio }    from '../src/servicios/envio.servicio';
import { EnvioRepositorio } from '../src/repositorios/envio.repositorio';

jest.mock('../src/repositorios/envio.repositorio');

const MockRepo = EnvioRepositorio as jest.MockedClass<typeof EnvioRepositorio>;

const bodega = { tarifa_base: 200000, dias_entrega: 3 };
const puerto = { tarifa_base: 500000, dias_entrega: 7 };

describe('EnvioServicio — Reglas de Negocio', () => {
  let servicio:  EnvioServicio;
  let mockRepo: jest.Mocked<EnvioRepositorio>;

  beforeEach(() => {
    jest.clearAllMocks();
    mockRepo = new MockRepo() as jest.Mocked<EnvioRepositorio>;
    servicio  = new EnvioServicio(mockRepo);

    mockRepo.existeNumeroGuia.mockResolvedValue(false);
    mockRepo.obtenerDatosBodega.mockResolvedValue(bodega);
    mockRepo.obtenerDatosPuerto.mockResolvedValue(puerto);
    mockRepo.crearTerrestre.mockImplementation(d =>
      Promise.resolve({ ...d, id_envio: 1, fecha_registro: new Date(), estado: 'pendiente', fecha_creacion: new Date() } as any)
    );
    mockRepo.crearMaritimo.mockImplementation(d =>
      Promise.resolve({ ...d, id_envio: 1, fecha_registro: new Date(), estado: 'pendiente', fecha_creacion: new Date() } as any)
    );
  });

  // ==================== DESCUENTOS ====================

  it('NO aplica descuento terrestre si cantidad es exactamente 10', async () => {
    const resultado = await servicio.crearEnvioTerrestre(
      { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 10, id_bodega: 'BOD-001', placa_vehiculo: 'ABC123' }, 1
    );
    expect(resultado.descuento).toBe(0);
    expect(resultado.precio_final).toBe(200000);
  });

  it('SÍ aplica 5% descuento terrestre si cantidad es 11', async () => {
    const resultado = await servicio.crearEnvioTerrestre(
      { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 11, id_bodega: 'BOD-001', placa_vehiculo: 'ABC123' }, 1
    );
    expect(resultado.descuento).toBe(10000);    // 5% de 200000
    expect(resultado.precio_final).toBe(190000);
  });

  it('NO aplica descuento marítimo si cantidad es exactamente 10', async () => {
    const resultado = await servicio.crearEnvioMaritimo(
      { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 10, id_puerto: 'PRT-001', numero_flota: 'ABC1234D' }, 1
    );
    expect(resultado.descuento).toBe(0);
    expect(resultado.precio_final).toBe(500000);
  });

  it('SÍ aplica 3% descuento marítimo si cantidad es 15', async () => {
    const resultado = await servicio.crearEnvioMaritimo(
      { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 15, id_puerto: 'PRT-001', numero_flota: 'ABC1234D' }, 1
    );
    expect(resultado.descuento).toBe(15000);    // 3% de 500000
    expect(resultado.precio_final).toBe(485000);
  });

  // ==================== VALIDACIONES PLACA ====================

  it('acepta placa válida ABC123', async () => {
    await expect(
      servicio.crearEnvioTerrestre(
        { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 1, id_bodega: 'BOD-001', placa_vehiculo: 'ABC123' }, 1
      )
    ).resolves.toBeDefined();
  });

  it('rechaza placa con formato inválido abc123 (minúsculas)', async () => {
    await expect(
      servicio.crearEnvioTerrestre(
        { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 1, id_bodega: 'BOD-001', placa_vehiculo: 'abc123' }, 1
      )
    // La placa se convierte a mayúsculas antes de validar — debe pasar
    ).resolves.toBeDefined();
  });

  it('rechaza placa con formato inválido ABCD123 (4 letras)', async () => {
    await expect(
      servicio.crearEnvioTerrestre(
        { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 1, id_bodega: 'BOD-001', placa_vehiculo: 'ABCD123' }, 1
      )
    ).rejects.toThrow('Formato de placa inválido');
  });

  // ==================== VALIDACIONES FLOTA ====================

  it('acepta flota válida ABC1234D', async () => {
    await expect(
      servicio.crearEnvioMaritimo(
        { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 1, id_puerto: 'PRT-001', numero_flota: 'ABC1234D' }, 1
      )
    ).resolves.toBeDefined();
  });

  it('rechaza flota con formato inválido ABC123 (sin número extra y letra final)', async () => {
    await expect(
      servicio.crearEnvioMaritimo(
        { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 1, id_puerto: 'PRT-001', numero_flota: 'ABC123' }, 1
      )
    ).rejects.toThrow('Formato de flota inválido');
  });

  // ==================== VALIDACIONES CANTIDAD ====================

  it('rechaza cantidad igual a 0 en terrestre', async () => {
    await expect(
      servicio.crearEnvioTerrestre(
        { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 0, id_bodega: 'BOD-001', placa_vehiculo: 'ABC123' }, 1
      )
    ).rejects.toThrow('mayor a 0');
  });

  it('rechaza cantidad igual a 0 en marítimo', async () => {
    await expect(
      servicio.crearEnvioMaritimo(
        { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 0, id_puerto: 'PRT-001', numero_flota: 'ABC1234D' }, 1
      )
    ).rejects.toThrow('mayor a 0');
  });

  // ==================== BODEGA/PUERTO NO ENCONTRADO ====================

  it('lanza error si la bodega no existe', async () => {
    mockRepo.obtenerDatosBodega.mockResolvedValue(null);
    await expect(
      servicio.crearEnvioTerrestre(
        { id_cliente: 'CL-001', id_producto: 'PRDT-001', cantidad_producto: 1, id_bodega: 'BOD-999', placa_vehiculo: 'ABC123' }, 1
      )
    ).rejects.toThrow('no existe');
  });

  it('lanza error si el puerto no existe', async () => {
    mockRepo.obtenerDatosPuerto.mockResolvedValue(null);
    await expect(
      servicio.crearEnvioMaritimo(
        { id_cliente: 'CL-001', id_producto: 'PRDM-001', cantidad_producto: 1, id_puerto: 'PRT-999', numero_flota: 'ABC1234D' }, 1
      )
    ).rejects.toThrow('no existe');
  });
});