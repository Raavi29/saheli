import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';
import { useApp } from '../context';
import { HOPE_TOWN } from '../lists';

const LAYERS = {
  street: { en: 'Street', hi: 'सड़क', url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', by: '© OpenStreetMap contributors', maxZoom: 19 },
  satellite: { en: 'Satellite', hi: 'सैटेलाइट', url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', by: '© Esri, Maxar, Earthstar Geographics', maxZoom: 18 },
  topo: { en: 'Terrain', hi: 'भू-भाग', url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', by: '© OpenStreetMap contributors, © OpenTopoMap', maxZoom: 17 },
};

const pin = (emoji, kind) => L.divIcon({ className: '', html: `<span class="pin ${kind}">${emoji}</span>`, iconSize: [36, 36], iconAnchor: [18, 18] });
// Built from text nodes, so a shop name can never become HTML.
function popup(title, note) {
  const box = document.createElement('div');
  const b = document.createElement('strong');
  b.textContent = title;
  const p = document.createElement('div');
  p.textContent = note;
  box.append(b, p);
  return box;
}

export default function ColonyMap({ shops, sahelis }) {
  const { t, name, lang } = useApp();
  const box = useRef(null);
  const [map, setMap] = useState(null);
  const [layer, setLayer] = useState('street');
  const [note, setNote] = useState('');

  useEffect(() => {
    const m = L.map(box.current, { center: HOPE_TOWN, zoom: 16, scrollWheelZoom: false });
    L.control.scale({ imperial: false }).addTo(m);
    L.circle(HOPE_TOWN, { radius: 600, color: '#C0392B', weight: 2, dashArray: '6 4', fillOpacity: 0.04, interactive: false }).addTo(m);
    setMap(m);
    return () => m.remove();
  }, []);

  useEffect(() => {
    if (!map) return undefined;
    const { url, by, maxZoom } = LAYERS[layer];
    const tiles = L.tileLayer(url, { attribution: by, maxZoom }).addTo(map);
    return () => tiles.remove();
  }, [map, layer]);

  useEffect(() => {
    if (!map) return undefined;
    const pins = L.layerGroup().addTo(map);
    for (const s of shops.filter((x) => x.lat)) {
      L.marker([s.lat, s.lng], { icon: pin('🏪', 'shop'), title: name(s), alt: name(s) }).bindPopup(popup(name(s), s.address)).addTo(pins);
    }
    for (const s of sahelis.filter((x) => x.lat)) {
      L.marker([s.lat, s.lng], { icon: pin('👩', s.badge.toLowerCase()), title: name(s), alt: name(s) })
        .bindPopup(popup(name(s), `${s.area}. ${t('Score', 'स्कोर')} ${s.score}`)).addTo(pins);
    }
    return () => pins.remove();
  }, [map, shops, sahelis, lang]);

  const locate = () => {
    setNote(t('Finding you', 'खोज रहे हैं'));
    if (!navigator.geolocation) return setNote(t('This browser cannot find your location.', 'यह ब्राउज़र आपकी जगह नहीं खोज सकता।'));
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      setNote('');
      const here = [coords.latitude, coords.longitude];
      map.setView(here, 16);
      L.circleMarker(here, { radius: 9, color: '#fff', weight: 3, fillColor: '#1B6EC2', fillOpacity: 1 }).addTo(map).bindPopup(t('You are here', 'आप यहाँ हैं')).openPopup();
    }, () => setNote(t('Your location is turned off for this page.', 'इस पेज के लिए लोकेशन बंद है।')));
  };

  return (
    <div className="stack">
      <div className="row">
        {Object.entries(LAYERS).map(([id, l]) => (
          <button key={id} aria-pressed={layer === id} onClick={() => setLayer(id)}>{t(l.en, l.hi)}</button>
        ))}
        <button onClick={locate}><LocateFixed size={16} aria-hidden /> {t('Where am I?', 'मैं कहाँ हूँ?')}</button>
        <span role="status">{note}</span>
      </div>
      <div ref={box} className="map" />
    </div>
  );
}
