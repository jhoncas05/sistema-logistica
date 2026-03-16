/**
 * Servicio de Clientes - Lógica de negocio.
 * Genera IDs automáticos en formato CL-001, CL-002, etc.
 * Valida reglas de negocio antes de persistir en BD.
 * No sabe nada de HTTP ni de SQL — eso lo hacen el controlador y el repositorio.
 */
import { ClienteRepositorio }                          from '../repositorios/cliente.repositorio';
import { Cliente, CrearClienteDTO, ActualizarClienteDTO } from '../modelos/cliente.modelo';

export class ClienteServicio {

  // Inyección de dependencias: el repositorio se pasa desde afuera
  // Esto permite usar un mock en los tests sin tocar la BD real
  constructor(private readonly repositorio: ClienteRepositorio) {}

  /**
   * Genera el próximo ID de cliente.
   * Si el último es CL-003, genera CL-004.
   * padStart(3, '0') asegura siempre 3 dígitos: CL-001, no CL-1.
   */
  private async generarId(): Promise<string> {
    const ultimo = await this.repositorio.obtenerUltimoId();
    if (!ultimo) return 'CL-001';

    const numero    = parseInt(ultimo.replace('CL-', ''), 10) + 1;
    const numeroPad = String(numero).padStart(3, '0');
    return `CL-${numeroPad}`;
  }

  /** Crea un nuevo cliente validando que el documento no esté duplicado */
  async crear(datos: CrearClienteDTO): Promise<Cliente> {
    const existe = await this.repositorio.existePorDocumento(datos.numero_documento);
    if (existe) {
      throw new Error(`Ya existe un cliente registrado con el documento ${datos.numero_documento}`);
    }

    const id_cliente = await this.generarId();
    return this.repositorio.crear({ ...datos, id_cliente });
  }

  /** Obtiene todos los clientes activos */
  async obtenerTodos(): Promise<Cliente[]> {
    return this.repositorio.obtenerTodos();
  }

  /** Busca un cliente por ID, lanza error si no existe */
  async obtenerPorId(id_cliente: string): Promise<Cliente> {
    const cliente = await this.repositorio.buscarPorId(id_cliente);
    if (!cliente) {
      throw new Error(`Cliente ${id_cliente} no encontrado`);
    }
    return cliente;
  }

  /** Actualiza un cliente verificando que exista primero */
  async actualizar(id_cliente: string, datos: ActualizarClienteDTO): Promise<Cliente> {
    await this.obtenerPorId(id_cliente); // Valida que existe
    return this.repositorio.actualizar(id_cliente, datos);
  }

  /** Elimina (soft delete) un cliente verificando que exista primero */
  async eliminar(id_cliente: string): Promise<void> {
    await this.obtenerPorId(id_cliente); // Valida que existe
    await this.repositorio.eliminar(id_cliente);
  }
}