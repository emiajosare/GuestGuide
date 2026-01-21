
import React, { useState, useEffect } from 'react';
import { Property, CheckRecord, Recomendacion, GuiaUso, CheckType } from './types';
import { apiService } from './services/apiService';
import { TEXTS } from './constants';
import Layout from './components/Layout';

// View Enums
enum View {
  LOGIN,
  HOME,
  WIFI,
  CHECK_IN_OUT,
  RULES,
  GUIDE,
  AREA,
  CONTACT
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>(View.LOGIN);
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookingCode, setBookingCode] = useState('');
  
  // States for Check-in/out
  const [huespedName, setHuespedName] = useState('');
  const [lastRecord, setLastRecord] = useState<CheckRecord | null>(null);

  const safeJsonParse = <T,>(jsonString: string | undefined | null, fallback: T): T => {
    if (!jsonString || typeof jsonString !== 'string' || jsonString.trim() === '') return fallback;
    try {
      return JSON.parse(jsonString) as T;
    } catch (e) {
      return fallback;
    }
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const propId = urlParams.get('property_id');
    const initialize = async () => {
      if (propId) {
        try {
          const data = await apiService.getPropertyById(propId);
          if (data) {
            setProperty(data);
            setCurrentView(View.HOME);
          } else {
            setError(TEXTS.error_not_found);
          }
        } catch (e) {
          setError('Error al cargar datos');
        }
      }
      setLoading(false);
    };
    initialize();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingCode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getPropertyByCode(bookingCode);
      if (data) {
        setProperty(data);
        setCurrentView(View.HOME);
      } else {
        setError(TEXTS.error_not_found);
      }
    } catch (e) {
      setError('Error al conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (view: View) => setCurrentView(view);
  const handleBack = () => setCurrentView(View.HOME);

  const handleCheckAction = async (tipo: CheckType) => {
    if (!property) return;
    setLoading(true);
    setLastRecord(null); // Limpiar éxito anterior
    try {
      const record = await apiService.registerCheck({
        property_id: property.property_id,
        codigo_reserva: property.codigo_reserva,
        tipo,
        nombre_huesped: huespedName
      });
      
      if (record) {
        setLastRecord(record);
        setHuespedName('');
      } else {
        alert('El servidor no respondió. Verifica tu conexión o el backend.');
      }
    } catch (e) {
      alert('Error crítico al intentar registrar.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && currentView === View.LOGIN) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-sky-600 border-r-2 border-transparent mx-auto mb-4"></div>
          <p className="text-gray-400 text-sm font-medium tracking-wide">{TEXTS.loading}</p>
        </div>
      </div>
    );
  }

  if (currentView === View.LOGIN) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-sm space-y-8">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-3xl blur opacity-25 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative bg-white rounded-3xl overflow-hidden shadow-xl border border-white/20">
              <img src="https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800" alt="Alojamiento" className="w-full h-48 object-cover" />
              <div className="p-4 bg-white text-center">
                <h2 className="text-2xl font-bold text-slate-800">{TEXTS.welcome}</h2>
                <p className="text-slate-400 text-xs uppercase tracking-[0.2em] mt-1 font-semibold">Experiencia Digital</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
            <form onSubmit={handleLogin} className="space-y-6">
              <div>
                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 ml-1">{TEXTS.enter_code}</label>
                <div className="relative">
                  <input type="text" value={bookingCode} onChange={(e) => setBookingCode(e.target.value)} placeholder="Escribe tu código..." className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-50 focus:border-sky-500 focus:bg-white text-sky-950 font-bold text-lg outline-none transition-all placeholder:text-slate-300 uppercase" required />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"><i className="fa-solid fa-key"></i></div>
                </div>
              </div>
              {error && <div className="p-3 bg-red-50 text-red-500 text-xs rounded-xl flex items-center animate-pulse"><i className="fa-solid fa-circle-exclamation mr-2"></i>{error}</div>}
              <button disabled={loading} className="w-full bg-slate-900 hover:bg-sky-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-slate-200 transform active:scale-[0.98] transition-all flex items-center justify-center text-sm uppercase tracking-widest">
                {loading ? <i className="fa-solid fa-spinner animate-spin"></i> : TEXTS.continue}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === View.HOME && property) {
    return (
      <Layout title={property.nombre_apartamento}>
        <div className="relative h-64 overflow-hidden">
          <img src={property.foto_portada_url} alt="Portada" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex flex-end p-6">
            <div className="self-end text-white">
              <p className="text-sky-300 font-medium uppercase text-xs tracking-widest">{property.ciudad}</p>
              <h2 className="text-2xl font-bold">{property.nombre_apartamento}</h2>
              <p className="text-sm opacity-90 line-clamp-1">{property.direccion}</p>
            </div>
          </div>
        </div>
        <div className="p-6">
          <div className="flex justify-between mb-8 bg-white p-4 rounded-2xl shadow-sm">
            <div className="text-center flex-1 border-r border-gray-100">
              <i className="fa-solid fa-bed text-sky-500 mb-1"></i>
              <p className="text-xs font-bold">{property.num_habitaciones}</p>
              <p className="text-[10px] text-gray-400 uppercase">Hab</p>
            </div>
            <div className="text-center flex-1 border-r border-gray-100">
              <i className="fa-solid fa-bath text-sky-500 mb-1"></i>
              <p className="text-xs font-bold">{property.num_banos}</p>
              <p className="text-[10px] text-gray-400 uppercase">Baños</p>
            </div>
            <div className="text-center flex-1">
              <i className="fa-solid fa-users text-sky-500 mb-1"></i>
              <p className="text-xs font-bold">{property.capacidad_personas}</p>
              <p className="text-[10px] text-gray-400 uppercase">Huesp</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <MenuButton icon="wifi" label={TEXTS.wifi} onClick={() => handleAction(View.WIFI)} color="bg-blue-50" iconColor="text-blue-600" />
            <MenuButton icon="clipboard-check" label={TEXTS.checkin_checkout} onClick={() => handleAction(View.CHECK_IN_OUT)} color="bg-emerald-50" iconColor="text-emerald-600" />
            <MenuButton icon="book-open" label={TEXTS.guide} onClick={() => handleAction(View.GUIDE)} color="bg-amber-50" iconColor="text-amber-600" />
            <MenuButton icon="scale-balanced" label={TEXTS.rules} onClick={() => handleAction(View.RULES)} color="bg-orange-50" iconColor="text-orange-600" />
            <MenuButton icon="map-location-dot" label={TEXTS.area} onClick={() => handleAction(View.AREA)} color="bg-purple-50" iconColor="text-purple-600" />
            <MenuButton icon="headset" label={TEXTS.contact} onClick={() => handleAction(View.CONTACT)} color="bg-pink-50" iconColor="text-pink-600" />
          </div>
        </div>
      </Layout>
    );
  }

  if (currentView === View.WIFI && property) {
    return (
      <Layout title={TEXTS.wifi} onBack={handleBack}>
        <div className="p-6 text-center">
          <div className="bg-blue-600 p-8 rounded-3xl text-white mb-8 shadow-lg">
            <i className="fa-solid fa-wifi text-6xl mb-4"></i>
            <h3 className="text-xl font-bold mb-1">{property.wifi_ssid}</h3>
            <p className="text-blue-200 text-sm">Red del apartamento</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
            <p className="text-gray-400 text-xs uppercase font-bold tracking-widest mb-2">Contraseña</p>
            <div className="flex items-center justify-between bg-gray-50 p-4 rounded-xl">
              <code className="text-lg font-mono font-bold text-gray-800">{property.wifi_password}</code>
              <button onClick={() => { navigator.clipboard.writeText(property.wifi_password); alert(TEXTS.copied); }} className="text-blue-600 p-2 hover:bg-blue-50 rounded-full transition-colors">
                <i className="fa-solid fa-copy"></i>
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (currentView === View.CHECK_IN_OUT && property) {
    return (
      <Layout title={TEXTS.checkin_checkout} onBack={handleBack}>
        <div className="p-6">
          <div className="mb-6 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-2">{TEXTS.guest_name} ({TEXTS.optional})</label>
            <input type="text" value={huespedName} onChange={(e) => setHuespedName(e.target.value)} className="w-full px-4 py-3 bg-gray-50 border-none rounded-xl focus:ring-2 focus:ring-sky-500 outline-none" placeholder="Ej: Juan Pérez" />
          </div>
          {lastRecord && (
            <div className="mb-6 bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-emerald-800 flex items-start animate-bounce">
              <i className="fa-solid fa-circle-check mt-1 mr-3 text-lg"></i>
              <div><p className="font-bold">¡Registro exitoso!</p></div>
            </div>
          )}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-sky-500">
              <h3 className="font-bold text-lg mb-2">Check-in</h3>
              <p className="text-gray-600 text-sm mb-4">{TEXTS.checkin_instructions}</p>
              <button disabled={loading} onClick={() => handleCheckAction('checkin')} className="w-full bg-sky-600 text-white py-3 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-50">
                {loading ? <i className="fa-solid fa-spinner animate-spin mr-2"></i> : "Registrar Check-in"}
              </button>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-gray-400">
              <h3 className="font-bold text-lg mb-2">Check-out</h3>
              <p className="text-gray-600 text-sm mb-4">{TEXTS.checkout_instructions}</p>
              <button disabled={loading} onClick={() => handleCheckAction('checkout')} className="w-full bg-gray-800 text-white py-3 rounded-xl font-bold shadow-md active:scale-95 transition-all disabled:opacity-50">
                {loading ? <i className="fa-solid fa-spinner animate-spin mr-2"></i> : "Registrar Check-out"}
              </button>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (currentView === View.RULES && property) {
    const rulesList = property.reglas ? property.reglas.split('\n').filter(r => r.trim() !== '') : [];
    return (
      <Layout title={TEXTS.rules} onBack={handleBack}>
        <div className="p-6">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            {rulesList.length > 0 ? (
              <ul className="space-y-4">
                {rulesList.map((rule, idx) => (
                  <li key={idx} className="flex items-start">
                    <span className="bg-orange-100 text-orange-600 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mr-3 mt-1 flex-shrink-0">{idx + 1}</span>
                    <p className="text-gray-700 text-sm leading-relaxed">{rule}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-gray-500 text-sm">No hay reglas registradas.</p>}
          </div>
        </div>
      </Layout>
    );
  }

  if (currentView === View.GUIDE && property) {
    const guideData: GuiaUso = safeJsonParse(property.guia_uso_json, {});
    const guideEntries = Object.entries(guideData);
    return (
      <Layout title={TEXTS.guide} onBack={handleBack}>
        <div className="p-6">
          {guideEntries.length > 0 ? (
            <div className="space-y-4">
              {guideEntries.map(([title, content], idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                  <h4 className="font-bold text-sky-800 mb-1">{title}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed">{content}</p>
                </div>
              ))}
            </div>
          ) : <div className="text-center py-10"><p className="text-gray-500">No hay guías de uso disponibles.</p></div>}
        </div>
      </Layout>
    );
  }

  if (currentView === View.AREA && property) {
    const recommendations: Recomendacion[] = safeJsonParse(property.recomendaciones_zona_json, []);
    return (
      <Layout title={TEXTS.area} onBack={handleBack}>
        <div className="p-6">
          {recommendations.length > 0 ? (
            <div className="space-y-6">
              {recommendations.map((rec, idx) => (
                <div key={idx} className="bg-white overflow-hidden rounded-3xl shadow-md border border-gray-100 p-5">
                  <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">{rec.tipo}</span>
                  <h4 className="text-lg font-bold text-gray-800 mb-2">{rec.nombre}</h4>
                  <p className="text-gray-600 text-sm leading-relaxed mb-4">{rec.descripcion}</p>
                  <a href={rec.url_mapa} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center w-full bg-purple-600 text-white py-3 rounded-xl font-bold text-sm shadow-md">
                    <i className="fa-solid fa-location-arrow mr-2"></i> Ver en Mapa
                  </a>
                </div>
              ))}
            </div>
          ) : <p className="text-gray-500 text-center">No hay recomendaciones.</p>}
        </div>
      </Layout>
    );
  }

  if (currentView === View.CONTACT && property) {
    const waNumber = String(property.whatsapp_number || '');
    const phNumber = String(property.phone_number || '');
    const hostName = property.host_name || 'Anfitrión';
    const dbPhoto = (property as any).host_photo_url || (property as any).host_photo;
    const hostPhoto = dbPhoto && String(dbPhoto).trim() !== '' ? String(dbPhoto) : `https://ui-avatars.com/api/?name=${encodeURIComponent(hostName)}&background=db2777&color=fff&size=128`;
    const waClean = waNumber.replace(/\D/g, '');
    const waMessage = encodeURIComponent(`Hola ${hostName}, soy huésped en ${property.nombre_apartamento}.`);

    return (
      <Layout title={TEXTS.contact} onBack={handleBack}>
        <div className="p-6 space-y-8">
          <section>
            <h3 className="text-lg font-bold mb-4 flex items-center text-gray-800"><i className="fa-solid fa-user-tie text-pink-500 mr-3"></i>Tu Anfitrión</h3>
            <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4">
              <img src={hostPhoto} alt={hostName} className="w-20 h-20 rounded-2xl object-cover border-4 border-pink-50 shadow-sm" onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(hostName)}`; }} />
              <div>
                <h4 className="font-bold text-gray-900 text-xl leading-tight">{hostName}</h4>
                <p className="text-pink-500 text-xs font-bold uppercase tracking-wider mt-1">Super Anfitrión</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 mt-6">
              <a href={`https://api.whatsapp.com/send?phone=${waClean}&text=${waMessage}`} target="_blank" rel="noopener noreferrer" className="flex items-center p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100">
                <i className="fa-brands fa-whatsapp text-2xl mr-4 text-emerald-500"></i>
                <div><p className="font-bold">WhatsApp</p><p className="text-xs opacity-75">{waNumber}</p></div>
              </a>
              <a href={`tel:${phNumber}`} className="flex items-center p-4 bg-sky-50 text-sky-700 rounded-2xl border border-sky-100">
                <i className="fa-solid fa-phone text-2xl mr-4 text-sky-500"></i>
                <div><p className="font-bold">Llamar</p><p className="text-xs opacity-75">{phNumber}</p></div>
              </a>
            </div>
          </section>
        </div>
      </Layout>
    );
  }
  return null;
};

const MenuButton: React.FC<{ icon: string, label: string, onClick: () => void, color: string, iconColor: string }> = ({ icon, label, onClick, color, iconColor }) => (
  <button onClick={onClick} className={`flex flex-col items-center justify-center p-6 ${color} rounded-3xl transition-transform active:scale-95 shadow-sm`}>
    <i className={`fa-solid fa-${icon} ${iconColor} text-2xl mb-3`}></i>
    <span className={`text-[10px] font-bold uppercase tracking-wide text-center leading-tight ${iconColor}`}>{label}</span>
  </button>
);

export default App;
