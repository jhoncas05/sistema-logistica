/**
 * Modelos del dominio de Productos.
 * Separamos productos terrestres y marítimos porque tienen
 * IDs diferentes (PRDT-XXX vs PRDM-XXX) y reglas de negocio distintas.
 */

export interface ProductoTerrestre {
  id_producto:     string;   // Formato: PRDT-001
  nombre_producto: string;
  descripcion:     string;
  categoria:       string;
  tipo_producto:   string;
  activo:          boolean;
  fecha_creacion:  Date;
}

export interface ProductoMaritimo {
  id_producto:     string;   // Formato: PRDM-001
  nombre_producto: string;
  descripcion:     string;
  categoria:       string;
  tipo_producto:   string;
  activo:          boolean;
  fecha_creacion:  Date;
}

// Para crear no se pasa el id ni activo ni fecha
export type CrearProductoTerrestreDTO = Omit<ProductoTerrestre, 'id_producto' | 'activo' | 'fecha_creacion'>;
export type CrearProductoMaritimoDTO  = Omit<ProductoMaritimo,  'id_producto' | 'activo' | 'fecha_creacion'>;

// Para actualizar todos los campos son opcionales
export type ActualizarProductoTerrestreDTO = Partial<CrearProductoTerrestreDTO>;
export type ActualizarProductoMaritimoDTO  = Partial<CrearProductoMaritimoDTO>;