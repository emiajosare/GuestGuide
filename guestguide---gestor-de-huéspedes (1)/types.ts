
export interface Property {
  property_id: string;
  codigo_reserva: string;
  nombre_apartamento: string;
  ciudad: string;
  direccion: string;
  foto_portada_url: string;
  wifi_ssid: string;
  wifi_password: string;
  num_habitaciones: number;
  num_banos: number;
  capacidad_personas: number;
  descripcion_corta: string;
  reglas: string;
  guia_uso_json: string; // Serialized object
  recomendaciones_zona_json: string; // Serialized array
  whatsapp_number: string;
  phone_number: string;
  host_name: string;      // Nuevo: Nombre del anfitrión
  host_photo_url: string; // Nuevo: URL de la foto del anfitrión
}

export interface GuiaUso {
  [key: string]: string;
}

export interface Recomendacion {
  nombre: string;
  tipo: string;
  descripcion: string;
  url_mapa: string;
}

export type CheckType = 'checkin' | 'checkout';

export interface CheckRecord {
  registro_id: string;
  property_id: string;
  codigo_reserva?: string;
  tipo: CheckType;
  fecha_hora: string;
  nombre_huesped?: string;
  notas?: string;
}

export interface AppTexts {
  [key: string]: string;
}
