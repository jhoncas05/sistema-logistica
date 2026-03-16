/**
 * Modelos del dominio de Bodegas y Puertos.
 * La tarifa_base y dias_entrega se usan en el servicio de envíos
 * para calcular precio y fecha de entrega automáticamente.
 */

export interface Bodega {
  id_bodega:      string;   // Formato: BOD-001
  direccion:      string;
  ciudad:         string;
  departamento:   string;
  tarifa_base:    number;   // Precio base del envío según bodega
  dias_entrega:   number;   // Días estimados de entrega
  activo:         boolean;
  fecha_creacion: Date;
}

export interface Puerto {
  id_puerto:      string;   // Formato: PRT-001
  direccion:      string;
  ciudad:         string;
  departamento:   string;
  tarifa_base:    number;   // Precio base del envío según puerto
  dias_entrega:   number;   // Días estimados de entrega
  activo:         boolean;
  fecha_creacion: Date;
}

// Para crear no se pasa id, activo ni fecha_creacion
export type CrearBodegaDTO  = Omit<Bodega,  'id_bodega' | 'activo' | 'fecha_creacion'>;
export type CrearPuertoDTO  = Omit<Puerto,  'id_puerto' | 'activo' | 'fecha_creacion'>;

// Para actualizar todos los campos son opcionales
export type ActualizarBodegaDTO = Partial<CrearBodegaDTO>;
export type ActualizarPuertoDTO = Partial<CrearPuertoDTO>;