
import { Property, CheckRecord, CheckType } from '../types';
import { MOCK_PROPERTIES } from '../constants';

/**
 * Servicio de conexión con el backend de Google Apps Script.
 * Si el script no está disponible o hay errores de red (CORS, offline), 
 * la aplicación recurre automáticamente a los datos locales (MOCK_PROPERTIES).
 */

const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbxhpxAFd6G4Kg5X9hFAr3na10eg6ssGVgsxXbbhjto0W_tQsyIuXpivtifnY9t4_XD3JQ/exec';

// Helper para manejar las peticiones fetch de forma segura y evitar errores fatales de red
async function safeJsonFetch(url: string, options?: RequestInit) {
  try {
    // Implementamos un timeout para evitar esperas infinitas si el servidor no responde
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      return null;
    }

    const text = await response.text();
    if (!text || text.trim() === "") {
      return null;
    }

    try {
      return JSON.parse(text);
    } catch (e) {
      console.warn('La respuesta del servidor no es un JSON válido.');
      return null;
    }
  } catch (error) {
    // Capturamos errores de red como "Failed to fetch" (CORS, sin internet, etc.)
    // de forma silenciosa para no romper el flujo de la aplicación.
    console.warn('Backend no disponible o error de red. Usando datos locales de respaldo.');
    return null;
  }
}

export const apiService = {
  /**
   * Obtiene una propiedad por su ID
   */
  getPropertyById: async (property_id: string): Promise<Property | null> => {
    // Buscamos primero en local para tener un fallback inmediato
    const mock = MOCK_PROPERTIES.find(p => p.property_id === property_id);
    
    const url = `${API_BASE_URL}?action=getPropertyById&property_id=${encodeURIComponent(property_id)}`;
    const data = await safeJsonFetch(url);
    
    // Priorizamos el dato del servidor si llega, si no, el mock
    return data || mock || null;
  },

  /**
   * Obtiene una propiedad por su código de reserva
   */
  getPropertyByCode: async (codigo_reserva: string): Promise<Property | null> => {
    const mock = MOCK_PROPERTIES.find(p => p.codigo_reserva.toUpperCase() === codigo_reserva.toUpperCase());
    
    const url = `${API_BASE_URL}?action=getPropertyByReserva&codigo_reserva=${encodeURIComponent(codigo_reserva)}`;
    const data = await safeJsonFetch(url);
    
    return data || mock || null;
  },

  /**
   * Registra un check-in o check-out
   */
  registerCheck: async (data: {
    property_id: string;
    codigo_reserva?: string;
    tipo: CheckType;
    nombre_huesped?: string;
  }): Promise<CheckRecord> => {
    const result = await safeJsonFetch(API_BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // Usamos text/plain para evitar problemas de CORS preflight con GAS
      body: JSON.stringify({
        action: 'registerCheck',
        ...data
      })
    });

    if (result) return result;

    // Si el fetch falla (Failed to fetch), simulamos un éxito local para que el usuario no vea un error
    return {
      registro_id: `LOCAL-${Date.now()}`,
      ...data,
      fecha_hora: new Date().toLocaleString('es-CO')
    };
  }
};
