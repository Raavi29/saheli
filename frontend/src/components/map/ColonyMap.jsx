// src/components/map/ColonyMap.jsx
// Uses Leaflet + OpenStreetMap — FREE, real map tiles, no API key needed
import { useEffect, useRef, useState } from 'react';
import { Navigation, RefreshCw, Layers } from 'lucide-react';
import { NV, SG, TC, AM, MAP_PINS, HOPE_TOWN } from '../../data/constants';

// SVG pin as data URI — colour-aware
function pinSVG(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 42" width="32" height="42">
    <path d="M16 0C7.163 0 0 7.163 0 16c0 10 16 26 16 26S32 26 32 16C32 7.163 24.837 0 16 0z"
      fill="${encodeURIComponent(color)}" stroke="white" stroke-width="2"/>
    <circle cx="16" cy="16" r="7" fill="white" opacity="0.9"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${svg}`;
}

const TYPE_EMOJI = { biz:'🏪', saheli:'👩', factory:'🏭', gate:'🚦' };
const TILE_LAYERS = {
  street:    { url:'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',                                          attr:'© OpenStreetMap contributors',         label:'Street' },
  satellite: { url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',attr:'© Esri, Maxar, Earthstar Geographics', label:'Satellite' },
  topo:      { url:'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',                                            attr:'© OpenTopoMap contributors',           label:'Topo' },
};

export default function ColonyMap({ dark, sahelis = [], lang = 'en' }) {
  const mapRef     = useRef(null);
  const leafletRef = useRef(null);
  const tileRef    = useRef(null);
  const [ready,    setReady]    = useState(false);
  const [gpsState, setGpsState] = useState('idle');
  const [tileMode, setTileMode] = useState('street');
  const [showLayers, setShowLayers] = useState(false);
  const userMarkerRef = useRef(null);

  // Dynamically import Leaflet (avoids SSR issues)
  useEffect(() => {
    import('leaflet').then(L => {
      if (leafletRef.current) return; // already inited
      if (!mapRef.current) return;

      // Fix default icon path (Vite + Leaflet quirk)
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl:       'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl:     'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      const map = L.map(mapRef.current, {
        center:           [HOPE_TOWN.lat, HOPE_TOWN.lng],
        zoom:             16,
        zoomControl:      true,
        attributionControl: true,
      });
      leafletRef.current = map;

      // Add tile layer
      const tile = TILE_LAYERS[tileMode];
      tileRef.current = L.tileLayer(tile.url, { attribution: tile.attr, maxZoom: 19 }).addTo(map);

      // Add static map pins
      MAP_PINS.forEach(pin => {
        const icon = L.icon({
          iconUrl:     pinSVG(pin.color),
          iconSize:    [28, 37],
          iconAnchor:  [14, 37],
          popupAnchor: [0, -37],
        });
        const marker = L.marker([pin.lat, pin.lng], { icon }).addTo(map);
        const emoji = TYPE_EMOJI[pin.type] || '📍';
        marker.bindPopup(`
          <div style="font-family:'Palatino Linotype',Georgia,serif;min-width:160px;padding:4px 0">
            <div style="font-size:15px;font-weight:800;color:${NV};margin-bottom:4px">${emoji} ${lang === 'hi' ? pin.labelHi : pin.label}</div>
            <div style="font-size:11px;color:#888;text-transform:capitalize">${pin.type}</div>
            ${pin.type === 'saheli' ? `<div style="margin-top:6px;font-size:11px;background:${AM}22;color:${AM};padding:2px 8px;border-radius:20px;display:inline-block">Hope Town Colony</div>` : ''}
          </div>
        `, { maxWidth: 240 });
      });

      // Add live saheli markers from API (if any)
      sahelis.forEach(s => {
        if (!s.lat || !s.lng) return;
        const icon = L.icon({ iconUrl: pinSVG(s.badge === 'Gold' ? AM : s.badge === 'Silver' ? SG : '#CD7F32'), iconSize: [24, 32], iconAnchor: [12, 32], popupAnchor: [0, -32] });
        L.marker([s.lat, s.lng], { icon }).addTo(map).bindPopup(`
          <div style="font-family:Georgia,serif;padding:4px 0">
            <b style="color:${NV}">${s.name}</b>
            <div style="font-size:11px;color:#888">${s.area || ''} · Score ${s.score}</div>
            <div style="margin-top:4px;font-size:11px;color:${s.badge==='Gold'?AM:SG}">${s.badge === 'Gold' ? '🥇' : s.badge === 'Silver' ? '🥈' : '🥉'} ${s.badge}</div>
          </div>
        `);
      });

      // Area circle — Hope Town colony boundary
      L.circle([HOPE_TOWN.lat, HOPE_TOWN.lng], {
        color: TC, fillColor: TC, fillOpacity: 0.04,
        weight: 1.5, dashArray: '6 4', radius: 600,
      }).addTo(map);

      // Scale bar
      L.control.scale({ imperial: false, position: 'bottomright' }).addTo(map);

      setReady(true);
    });

    return () => {
      if (leafletRef.current) { leafletRef.current.remove(); leafletRef.current = null; }
    };
  }, []);

  // Swap tile layers
  useEffect(() => {
    if (!leafletRef.current || !ready) return;
    import('leaflet').then(L => {
      if (tileRef.current) { leafletRef.current.removeLayer(tileRef.current); }
      const t = TILE_LAYERS[tileMode];
      tileRef.current = L.tileLayer(t.url, { attribution: t.attr, maxZoom: 19 }).addTo(leafletRef.current);
    });
  }, [tileMode, ready]);

  // GPS locate me
  const locateMe = () => {
    setGpsState('loading');
    navigator.geolocation?.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setGpsState('done');
        import('leaflet').then(L => {
          if (!leafletRef.current) return;
          leafletRef.current.setView([lat, lng], 17);
          if (userMarkerRef.current) leafletRef.current.removeLayer(userMarkerRef.current);
          userMarkerRef.current = L.circleMarker([lat, lng], {
            radius: 10, fillColor: '#4285F4', fillOpacity: 1,
            color: 'white', weight: 3,
          }).addTo(leafletRef.current).bindPopup('📍 You are here').openPopup();
        });
      },
      () => setGpsState('error')
    );
  };

  return (
    <div className="relative rounded-2xl overflow-hidden" style={{ height: 420, border: dark ? '2px solid #2d3748' : '2px solid #C8D8C8' }}>
      {/* Leaflet map container */}
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />

      {/* Loading overlay */}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center" style={{ background: dark ? '#1a2832' : '#e8f0e4' }}>
          <div className="text-center space-y-2">
            <div style={{ width: 32, height: 32, border: `3px solid ${TC}33`, borderTopColor: TC, borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: '0 auto' }} />
            <div className="text-sm" style={{ color: dark ? '#aaa' : '#666' }}>Loading map…</div>
          </div>
        </div>
      )}

      {/* Controls overlay */}
      <div className="absolute top-3 right-3 flex flex-col gap-2 z-[1000]">
        {/* GPS button */}
        <button onClick={locateMe}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shadow-lg text-white"
          style={{ background: gpsState === 'done' ? SG : gpsState === 'error' ? TC : NV }}>
          {gpsState === 'loading' ? <RefreshCw size={12} style={{ animation: 'spin 0.7s linear infinite' }} /> : <Navigation size={12} />}
          {gpsState === 'loading' ? 'Locating…' : gpsState === 'done' ? 'Located ✓' : gpsState === 'error' ? 'GPS Error' : 'My Location'}
        </button>

        {/* Layer switcher */}
        <div className="relative">
          <button onClick={() => setShowLayers(v => !v)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold shadow-lg text-white"
            style={{ background: NV }}>
            <Layers size={12} />
            {TILE_LAYERS[tileMode].label}
          </button>
          {showLayers && (
            <div className="absolute right-0 top-full mt-1 rounded-xl overflow-hidden shadow-xl z-50"
              style={{ background: dark ? '#1e2d3d' : '#fff', border: `1.5px solid ${dark ? '#2d3f52' : '#EDE7DE'}` }}>
              {Object.entries(TILE_LAYERS).map(([key, t]) => (
                <button key={key}
                  onClick={() => { setTileMode(key); setShowLayers(false); }}
                  className="w-full px-4 py-2 text-left text-xs font-semibold hover:opacity-80 whitespace-nowrap"
                  style={{ background: tileMode === key ? TC : 'transparent', color: tileMode === key ? 'white' : dark ? '#ddd' : NV }}>
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="absolute bottom-8 left-2 z-[999] text-xs px-3 py-2 rounded-xl flex gap-3 shadow-md"
        style={{ background: dark ? 'rgba(13,27,42,0.88)' : 'rgba(255,255,255,0.92)', color: dark ? '#ddd' : '#444' }}>
        <span>🏪 Business</span>
        <span>👩 Saheli</span>
        <span>🏭 Factory</span>
      </div>
    </div>
  );
}
