/**
 * Modelos del dominio de Envíos.
 * Separamos terrestres y marítimos porque tienen campos distintos:
 *   Terrestre → placa_vehiculo + id_bodega
 *   Marítimo  → numero_flota  + id_puerto
 */

export type EstadoEnvio = 'pendiente' | 'en_transito' | 'entregado' | 'cancelado';

export interface EnvioTerrestre {
  id_envio:          number;
  numero_guia:       string;   // 10 caracteres alfanuméricos únicos
  id_cliente:        string;
  id_producto:       string;
  cantidad_producto: number;
  fecha_registro:    Date;
  fecha_entrega:     Date;
  id_bodega:         string;
  precio_envio:      number;
  descuento:         number;   // 5% si cantidad > 10
  precio_final:      number;
  placa_vehiculo:    string;   // Formato: AAA123
  id_usuario:        number;
  estado:            EstadoEnvio;
  fecha_creacion:    Date;
}

export interface EnvioMaritimo {
  id_envio:          number;
  numero_guia:       string;   // 10 caracteres alfanuméricos únicos
  id_cliente:        string;
  id_producto:       string;
  cantidad_producto: number;
  fecha_registro:    Date;
  fecha_entrega:     Date;
  id_puerto:         string;
  precio_envio:      number;
  descuento:         number;   // 3% si cantidad > 10
  precio_final:      number;
  numero_flota:      string;   // Formato: AAA1234A
  id_usuario:        number;
  estado:            EstadoEnvio;
  fecha_creacion:    Date;
}

// Solo los campos que el usuario envía al crear un envío terrestre
export type CrearEnvioTerrestreDTO = Pick<EnvioTerrestre,
  'id_cliente' | 'id_producto' | 'cantidad_producto' | 'id_bodega' | 'placa_vehiculo'
>;

// Solo los campos que el usuario envía al crear un envío marítimo
export type CrearEnvioMaritimoDTO = Pick<EnvioMaritimo,
  'id_cliente' | 'id_producto' | 'cantidad_producto' | 'id_puerto' | 'numero_flota'
>;