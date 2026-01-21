
import { AppTexts, Property } from './types';

export const TEXTS: AppTexts = {
  welcome: "Bienvenido",
  enter_code: "Ingrese su código de reserva",
  continue: "Continuar",
  wifi: "WiFi",
  checkin_checkout: "Check-in / Out",
  rules: "Reglas",
  guide: "Guía del Apartamento",
  area: "Zona y Recomendaciones",
  contact: "Contacto",
  error_not_found: "Apartamento o código no encontrado",
  loading: "Cargando experiencia...",
  copy_pw: "Copiar contraseña",
  copied: "¡Copiado!",
  show_pw: "Mostrar",
  hide_pw: "Ocultar",
  register_checkin: "Registrar Check-in",
  register_checkout: "Registrar Check-out",
  guest_name: "Nombre del huésped",
  optional: "Opcional",
  checkin_instructions: "El check-in está disponible a partir de las 3:00 PM. Por favor, asegúrese de haber recibido las llaves o el código de acceso.",
  checkout_instructions: "El check-out debe realizarse antes de las 11:00 AM. Recuerde apagar luces y aire acondicionado.",
  whatsapp_host: "WhatsApp Anfitrión",
  call_host: "Llamar Anfitrión",
  emergency_title: "Emergencias",
  admin_info: "Información Administración"
};

export const MOCK_PROPERTIES: Property[] = [
  {
    property_id: "APT001",
    codigo_reserva: "RESERVA123",
    nombre_apartamento: "Apartamento Vista Mar Pozos Colorados",
    ciudad: "Santa Marta",
    direccion: "Carrera 1 # 10-20, Edificio Ocean",
    foto_portada_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800",
    wifi_ssid: "Ocean_Guest_001",
    wifi_password: "playa_brisa_mar",
    num_habitaciones: 2,
    num_banos: 2,
    capacidad_personas: 6,
    descripcion_corta: "Hermoso apartamento con vista directo al mar en la mejor zona de Pozos Colorados. Totalmente equipado.",
    reglas: "Prohibido fumar en el interior.\nNo se permiten mascotas.\nRespetar el horario de silencio (10 PM - 8 AM).\nNo se permiten fiestas.",
    guia_uso_json: JSON.stringify({
      "Aire Acondicionado": "No bajar de 22°C para evitar congelamiento. Mantener ventanas cerradas.",
      "Televisor": "Use el control LG negro. El acceso a Netflix es libre, no cambie de cuenta.",
      "Cocina": "La estufa es de inducción. Solo use ollas con base ferrosa.",
      "Calentador": "Ubicado en el área de labores. Ya está configurado, no tocar perillas."
    }),
    recomendaciones_zona_json: JSON.stringify([
      {
        nombre: "Playa Pozos Colorados",
        tipo: "Playa",
        descripcion: "Acceso directo desde el edificio. Arena blanca y aguas tranquilas.",
        url_mapa: "https://maps.google.com/?q=Pozos+Colorados"
      },
      {
        nombre: "Supermercado Carulla",
        tipo: "Supermercado",
        descripcion: "A 5 minutos a pie. Encuentra todo lo necesario.",
        url_mapa: "https://maps.google.com/?q=Carulla+Zazuue"
      }
    ]),
    whatsapp_number: "+57 300 123 4567",
    phone_number: "+57 300 123 4567",
    host_name: "Andrés Rodríguez",
    host_photo_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
  }
];
