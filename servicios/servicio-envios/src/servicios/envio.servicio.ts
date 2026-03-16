/**
 * Servicio de Envíos — El núcleo de las reglas de negocio del sistema.
 *
 * Reglas implementadas:
 * ✅ Descuento 5% en terrestre si cantidad_producto > 10
 * ✅ Descuento 3% en marítimo  si cantidad_producto > 10
 * ✅ numero_guia único de 10 caracteres alfanuméricos
 * ✅ cantidad_producto debe ser mayor a 0
 * ✅ Validación formato placa: AAA123 (3 letras + 3 números)
 * ✅ Validación formato flota: AAA1234A (3 letras + 4 números + 1 letra)
 * ✅ Cálculo automático de fecha_entrega según bodega/puerto
 * ✅ Cálculo automático de precio según tarifa de bodega/puerto
 * ✅ Cada envío queda relacionado a un cliente y a un usuario
 */
import crypto                from 'crypto';
import { EnvioRepositorio }  from '../repositorios/envio.repositorio';
import {
  EnvioTerrestre, EnvioMaritimo,
  CrearEnvioTerrestreDTO, CrearEnvioMaritimoDTO,
} from '../modelos/envio.modelo';

// Formatos requeridos por la especificación del sistema
const REGEX_PLACA  = /^[A-Z]{3}[0-9]{3}$/;       // AAA123
const REGEX_FLOTA  = /^[A-Z]{3}[0-9]{4}[A-Z]$/;  // AAA1234A

// Reglas de descuento por volumen
const UMBRAL_DESCUENTO    = 10;    // Cantidad mínima para aplicar descuento
const DESCUENTO_TERRESTRE = 0.05;  // 5% para envíos terrestres
const DESCUENTO_MARITIMO  = 0.03;  // 3% para envíos marítimos

export class EnvioServicio {

  constructor(private readonly repositorio: EnvioRepositorio) {}

  /**
   * Genera un número de guía único de 10 caracteres.
   * Usa crypto para aleatoriedad criptográfica — más seguro que Math.random().
   * Verifica en BD que no exista antes de usarlo (garantía de unicidad).
   */
  private async generarNumeroGuia(): Promise<string> {
    let guia:   string;
    let existe: boolean;

    do {
      // 5 bytes aleatorios → 10 caracteres hexadecimales en mayúsculas
      guia   = crypto.randomBytes(5).toString('hex').toUpperCase();
      existe = await this.repositorio.existeNumeroGuia(guia);
    } while (existe); // Reintentar si por alguna casualidad ya existe

    return guia;
  }

  /**
   * Calcula precio con descuento para envío terrestre.
   * Regla: si cantidad > 10 → descuento del 5% sobre la tarifa base.
   */
  private calcularPrecioTerrestre(
    tarifa:   number,
    cantidad: number
  ): { precio_envio: number; descuento: number; precio_final: number } {
    const precio_envio = tarifa;
    const descuento    = cantidad > UMBRAL_DESCUENTO
      ? precio_envio * DESCUENTO_TERRESTRE
      : 0;
    const precio_final = precio_envio - descuento;
    return { precio_envio, descuento, precio_final };
  }

  /**
   * Calcula precio con descuento para envío marítimo.
   * Regla: si cantidad > 10 → descuento del 3% sobre la tarifa base.
   */
  private calcularPrecioMaritimo(
    tarifa:   number,
    cantidad: number
  ): { precio_envio: number; descuento: number; precio_final: number } {
    const precio_envio = tarifa;
    const descuento    = cantidad > UMBRAL_DESCUENTO
      ? precio_envio * DESCUENTO_MARITIMO
      : 0;
    const precio_final = precio_envio - descuento;
    return { precio_envio, descuento, precio_final };
  }

  /**
   * Calcula la fecha de entrega estimada sumando los días al día de hoy.
   */
  private calcularFechaEntrega(diasEntrega: number): Date {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() + diasEntrega);
    return fecha;
  }

  /**
   * Registra un envío terrestre aplicando todas las reglas de negocio.
   * Flujo:
   * 1. Validar cantidad > 0
   * 2. Validar formato de placa
   * 3. Obtener tarifa y días de la bodega
   * 4. Calcular precio y descuento
   * 5. Calcular fecha de entrega
   * 6. Generar número de guía único
   * 7. Persistir en BD
   */
  async crearEnvioTerrestre(
    datos:      CrearEnvioTerrestreDTO,
    id_usuario: number
  ): Promise<EnvioTerrestre> {

    // Validación 1: cantidad debe ser mayor a 0
    if (datos.cantidad_producto <= 0) {
      throw new Error('La cantidad de producto debe ser mayor a 0');
    }

    // Validación 2: formato de placa AAA123
    const placaMayuscula = datos.placa_vehiculo.toUpperCase();
    if (!REGEX_PLACA.test(placaMayuscula)) {
      throw new Error(
        'Formato de placa inválido. Debe ser 3 letras seguidas de 3 números. Ejemplo: AAA123'
      );
    }

    // Obtener datos de la bodega para calcular precio y fecha
    const bodega = await this.repositorio.obtenerDatosBodega(datos.id_bodega);
    if (!bodega) {
      throw new Error(`La bodega ${datos.id_bodega} no existe o está inactiva`);
    }

    // Calcular precio con posible descuento por volumen
    const { precio_envio, descuento, precio_final } = this.calcularPrecioTerrestre(
      bodega.tarifa_base,
      datos.cantidad_producto
    );

    // Calcular fecha estimada de entrega
    const fecha_entrega = this.calcularFechaEntrega(bodega.dias_entrega);

    // Generar número de guía único
    const numero_guia = await this.generarNumeroGuia();

    return this.repositorio.crearTerrestre({
      ...datos,
      placa_vehiculo: placaMayuscula,
      numero_guia,
      precio_envio,
      descuento,
      precio_final,
      fecha_entrega,
      id_usuario,
    });
  }

  /**
   * Registra un envío marítimo aplicando todas las reglas de negocio.
   * Flujo similar al terrestre pero con flota en vez de placa
   * y puerto en vez de bodega.
   */
  async crearEnvioMaritimo(
    datos:      CrearEnvioMaritimoDTO,
    id_usuario: number
  ): Promise<EnvioMaritimo> {

    // Validación 1: cantidad debe ser mayor a 0
    if (datos.cantidad_producto <= 0) {
      throw new Error('La cantidad de producto debe ser mayor a 0');
    }

    // Validación 2: formato de flota AAA1234A
    const flotaMayuscula = datos.numero_flota.toUpperCase();
    if (!REGEX_FLOTA.test(flotaMayuscula)) {
      throw new Error(
        'Formato de flota inválido. Debe ser 3 letras, 4 números y 1 letra al final. Ejemplo: AAA1234A'
      );
    }

    // Obtener datos del puerto
    const puerto = await this.repositorio.obtenerDatosPuerto(datos.id_puerto);
    if (!puerto) {
      throw new Error(`El puerto ${datos.id_puerto} no existe o está inactivo`);
    }

    // Calcular precio con posible descuento por volumen
    const { precio_envio, descuento, precio_final } = this.calcularPrecioMaritimo(
      puerto.tarifa_base,
      datos.cantidad_producto
    );

    // Calcular fecha estimada de entrega
    const fecha_entrega = this.calcularFechaEntrega(puerto.dias_entrega);

    // Generar número de guía único
    const numero_guia = await this.generarNumeroGuia();

    return this.repositorio.crearMaritimo({
      ...datos,
      numero_flota: flotaMayuscula,
      numero_guia,
      precio_envio,
      descuento,
      precio_final,
      fecha_entrega,
      id_usuario,
    });
  }

  async obtenerTodosTerrestre(): Promise<EnvioTerrestre[]> {
    return this.repositorio.obtenerTodosTerrestre();
  }

  async obtenerTodosMaritimo(): Promise<EnvioMaritimo[]> {
    return this.repositorio.obtenerTodosMaritimo();
  }

  async obtenerTerrestrePorId(id_envio: number): Promise<EnvioTerrestre> {
    const envio = await this.repositorio.buscarTerrestrePorId(id_envio);
    if (!envio) throw new Error(`Envío terrestre ${id_envio} no encontrado`);
    return envio;
  }

  async obtenerMaritimoPorId(id_envio: number): Promise<EnvioMaritimo> {
    const envio = await this.repositorio.buscarMaritimoPorId(id_envio);
    if (!envio) throw new Error(`Envío marítimo ${id_envio} no encontrado`);
    return envio;
  }

  async actualizarEstadoTerrestre(id_envio: number, estado: string): Promise<EnvioTerrestre> {
    const estadosValidos = ['pendiente', 'en_transito', 'entregado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      throw new Error(`Estado inválido. Opciones: ${estadosValidos.join(', ')}`);
    }
    await this.obtenerTerrestrePorId(id_envio);
    return this.repositorio.actualizarEstadoTerrestre(id_envio, estado);
  }

  async actualizarEstadoMaritimo(id_envio: number, estado: string): Promise<EnvioMaritimo> {
    const estadosValidos = ['pendiente', 'en_transito', 'entregado', 'cancelado'];
    if (!estadosValidos.includes(estado)) {
      throw new Error(`Estado inválido. Opciones: ${estadosValidos.join(', ')}`);
    }
    await this.obtenerMaritimoPorId(id_envio);
    return this.repositorio.actualizarEstadoMaritimo(id_envio, estado);
  }
}