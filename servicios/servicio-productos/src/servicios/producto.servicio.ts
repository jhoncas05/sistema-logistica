/**
 * Servicio de Productos - Lógica de negocio.
 * Genera IDs automáticos:
 *   Terrestres → PRDT-001, PRDT-002, PRDT-003...
 *   Marítimos  → PRDM-001, PRDM-002, PRDM-003...
 */
import { ProductoRepositorio } from '../repositorios/producto.repositorio';
import {
  ProductoTerrestre, ProductoMaritimo,
  CrearProductoTerrestreDTO, CrearProductoMaritimoDTO,
  ActualizarProductoTerrestreDTO, ActualizarProductoMaritimoDTO,
} from '../modelos/producto.modelo';

export class ProductoServicio {

  constructor(private readonly repositorio: ProductoRepositorio) {}

  // ---- Generadores de ID ----

  private async generarIdTerrestre(): Promise<string> {
    const ultimo = await this.repositorio.obtenerUltimoIdTerrestre();
    if (!ultimo) return 'PRDT-001';
    const numero = parseInt(ultimo.replace('PRDT-', ''), 10) + 1;
    return `PRDT-${String(numero).padStart(3, '0')}`;
  }

  private async generarIdMaritimo(): Promise<string> {
    const ultimo = await this.repositorio.obtenerUltimoIdMaritimo();
    if (!ultimo) return 'PRDM-001';
    const numero = parseInt(ultimo.replace('PRDM-', ''), 10) + 1;
    return `PRDM-${String(numero).padStart(3, '0')}`;
  }

  // ==================== TERRESTRES ====================

  async crearTerrestre(datos: CrearProductoTerrestreDTO): Promise<ProductoTerrestre> {
    const id_producto = await this.generarIdTerrestre();
    return this.repositorio.crearTerrestre({ ...datos, id_producto });
  }

  async obtenerTodosTerrestre(): Promise<ProductoTerrestre[]> {
    return this.repositorio.obtenerTodosTerrestre();
  }

  async obtenerTerrestrePorId(id: string): Promise<ProductoTerrestre> {
    const producto = await this.repositorio.buscarTerrestrePorId(id);
    if (!producto) throw new Error(`Producto terrestre ${id} no encontrado`);
    return producto;
  }

  async actualizarTerrestre(id: string, datos: ActualizarProductoTerrestreDTO): Promise<ProductoTerrestre> {
    await this.obtenerTerrestrePorId(id); // Valida que existe
    return this.repositorio.actualizarTerrestre(id, datos);
  }

  async eliminarTerrestre(id: string): Promise<void> {
    await this.obtenerTerrestrePorId(id); // Valida que existe
    await this.repositorio.eliminarTerrestre(id);
  }

  // ==================== MARITIMOS ====================

  async crearMaritimo(datos: CrearProductoMaritimoDTO): Promise<ProductoMaritimo> {
    const id_producto = await this.generarIdMaritimo();
    return this.repositorio.crearMaritimo({ ...datos, id_producto });
  }

  async obtenerTodosMaritimo(): Promise<ProductoMaritimo[]> {
    return this.repositorio.obtenerTodosMaritimo();
  }

  async obtenerMaritimoPorId(id: string): Promise<ProductoMaritimo> {
    const producto = await this.repositorio.buscarMaritimoPorId(id);
    if (!producto) throw new Error(`Producto marítimo ${id} no encontrado`);
    return producto;
  }

  async actualizarMaritimo(id: string, datos: ActualizarProductoMaritimoDTO): Promise<ProductoMaritimo> {
    await this.obtenerMaritimoPorId(id); // Valida que existe
    return this.repositorio.actualizarMaritimo(id, datos);
  }

  async eliminarMaritimo(id: string): Promise<void> {
    await this.obtenerMaritimoPorId(id); // Valida que existe
    await this.repositorio.eliminarMaritimo(id);
  }
}