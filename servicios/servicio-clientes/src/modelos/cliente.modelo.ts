/**
 * Modelos del dominio de Clientes.
 * Los tipos literales restringen los valores posibles.
 * TypeScript dará error si alguien intenta usar un valor no permitido.
 */

export type TipoDocumento = 'Cedula' | 'NIT' | 'Pasaporte' | 'RUT';
export type TipoCliente   = 'terrestre' | 'maritimo' | 'ambos';

export interface Cliente {
  id_cliente:       string;
  razon_social:     string;
  tipo_documento:   TipoDocumento;
  numero_documento: string;
  tipo_cliente:     TipoCliente;
  telefono:         string;
  correo:           string;
  direccion:        string;
  ciudad:           string;
  departamento:     string;
  activo:           boolean;
  fecha_creacion:   Date;
}

// Para crear un cliente no se pasa el id (se genera automático)
export type CrearClienteDTO = Omit<Cliente, 'id_cliente' | 'activo' | 'fecha_creacion'>;

// Para actualizar, todos los campos son opcionales
export type ActualizarClienteDTO = Partial<CrearClienteDTO>;