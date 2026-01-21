
import { Property, CheckRecord, CheckType } from '../types';
import { MOCK_PROPERTIES } from '../constants';

const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbyndGsBc-6liQXOVopnGrOLblaNUBZSxL-3-a9n7uQ3WDHF9zmXeJ0yGWFxDZSM5VIDng/exec';

async function safeJsonFetch(url: string, options?: RequestInit) {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000); // Aumentado a 8s para GAS
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      redirect: 'follow' // Crucial para Google Apps Script
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) return null;

    const text = await response.text();
    if (!text || text.trim() === "") return null;

    try {
      return JSON.parse(text);
    } catch (e) {
      return null;
    }
  } catch (error) {
    console.error('Error en la petición:', error);
    return null;
  }
}

export const apiService = {
  getPropertyById: async (property_id: string): Promise<Property | null> => {
    const mock = MOCK_PROPERTIES.find(p => p.property_id === property_id);
    const url = `${API_BASE_URL}?action=getPropertyById&property_id=${encodeURIComponent(property_id)}`;
    const data = await safeJsonFetch(url);
    return data || mock || null;
  },

  getPropertyByCode: async (codigo_reserva: string): Promise<Property | null> => {
    const mock = MOCK_PROPERTIES.find(p => p.codigo_reserva.toUpperCase() === codigo_reserva.toUpperCase());
    const url = `${API_BASE_URL}?action=getPropertyByReserva&codigo_reserva=${encodeURIComponent(codigo_reserva)}`;
    const data = await safeJsonFetch(url);
    return data || mock || null;
  },

  registerCheck: async (data: {
    property_id: string;
    codigo_reserva?: string;
    tipo: CheckType;
    nombre_huesped?: string;
  }): Promise<CheckRecord | null> => {
    const result = await safeJsonFetch(API_BASE_URL, {
      method: 'POST',
      // GAS no soporta Content-Type application/json en CORS simple, usamos text/plain
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'registerCheck',
        ...data
      })
    });

    // Si result es null, la petición falló realmente. No simulamos éxito.
    return result;
  }
};
