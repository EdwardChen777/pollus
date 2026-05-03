import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { states, CATEGORY_SUBISSUES } from '../data/mockData';

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const GEOJSON_URL =
  'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json';

// Collect all sub-issue ids for embedding into GeoJSON properties
const ALL_SUB_IDS = Object.values(CATEGORY_SUBISSUES).flatMap((defs) => defs.map((d) => d.id));

const COLOR_EXPR = (propId) => [
  'interpolate', ['linear'], ['get', propId],
  0,  '#eff6ff',
  20, '#bfdbfe',
  40, '#fecaca',
  65, '#ef4444',
  85, '#b91c1c',
  100,'#7f1d1d',
];

function buildGeoJSON(base) {
  const nameToAbbr = {};
  Object.entries(states).forEach(([abbr, s]) => { nameToAbbr[s.name] = abbr; });

  return {
    ...base,
    features: base.features.map((f) => {
      const abbr = nameToAbbr[f.properties.name] || '';
      const sd = abbr ? states[abbr] : null;

      const props = { ...f.properties, abbr };
      if (sd) {
        // Embed all category and sub-issue scores so we can switch via setPaintProperty
        for (const key of ['housing','healthcare','education','safety','economy','guns','climate','immigration', ...ALL_SUB_IDS]) {
          props[key] = sd[key] ?? 50;
        }
      } else {
        for (const key of ['housing','healthcare','education','safety','economy','guns','climate','immigration', ...ALL_SUB_IDS]) {
          props[key] = 50;
        }
      }
      return { ...f, properties: props };
    }),
  };
}

export default function Map({ selectedSubIssue, onStateClick }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const popupRef = useRef(null);
  const [ready, setReady] = useState(false);
  const noToken = !TOKEN;

  // Track selected sub-issue label for tooltip
  const subIssueLabelRef = useRef('');

  // Fetch GeoJSON and init map
  useEffect(() => {
    if (!TOKEN) return;

    fetch(GEOJSON_URL)
      .then((r) => r.json())
      .then((base) => {
        const enriched = buildGeoJSON(base);

        mapboxgl.accessToken = TOKEN;
        const map = new mapboxgl.Map({
          container: containerRef.current,
          style: 'mapbox://styles/mapbox/light-v11',
          center: [-98, 39],
          zoom: 3.8,
          minZoom: 2,
        });
        mapRef.current = map;
        map.addControl(new mapboxgl.NavigationControl(), 'top-left');

        const popup = new mapboxgl.Popup({
          closeButton: false,
          closeOnClick: false,
          className: 'pollis-popup',
        });
        popupRef.current = popup;

        map.on('load', () => {
          map.addSource('states', { type: 'geojson', data: enriched });

          map.addLayer({
            id: 'states-fill',
            type: 'fill',
            source: 'states',
            paint: {
              'fill-color': COLOR_EXPR(selectedSubIssue),
              'fill-opacity': 0.82,
              'fill-color-transition': { duration: 500, delay: 0 },
            },
          });

          map.addLayer({
            id: 'states-border',
            type: 'line',
            source: 'states',
            paint: { 'line-color': '#ffffff', 'line-width': 1.2 },
          });

          map.addLayer({
            id: 'states-highlight',
            type: 'line',
            source: 'states',
            filter: ['==', ['get', 'name'], ''],
            paint: { 'line-color': '#1e293b', 'line-width': 3 },
          });

          map.on('mousemove', 'states-fill', (e) => {
            map.getCanvas().style.cursor = 'pointer';
            const { name, abbr } = e.features[0].properties;
            const score = abbr && states[abbr] ? states[abbr][selectedSubIssue] ?? 50 : 50;
            const label = subIssueLabelRef.current;
            popup
              .setLngLat(e.lngLat)
              .setHTML(
                `<div style="font-family:sans-serif;padding:4px 2px;min-width:180px">
                  <div style="font-weight:800;font-size:13px;color:#1e293b;margin-bottom:3px">${name}</div>
                  <div style="font-size:11px;color:#64748b;margin-bottom:6px">${label}</div>
                  <div style="display:flex;align-items:center;gap:6px">
                    <div style="flex:1;height:6px;background:#e2e8f0;border-radius:3px;overflow:hidden">
                      <div style="height:100%;width:${score}%;background:linear-gradient(90deg,#93c5fd,#ef4444);border-radius:3px"></div>
                    </div>
                    <span style="font-weight:700;font-size:13px;color:#1e293b">${score}%</span>
                  </div>
                </div>`
              )
              .addTo(map);
          });

          map.on('mouseleave', 'states-fill', () => {
            map.getCanvas().style.cursor = '';
            popup.remove();
          });

          map.on('click', 'states-fill', (e) => {
            const { name, abbr } = e.features[0].properties;
            map.setFilter('states-highlight', ['==', ['get', 'name'], name]);
            if (onStateClick && abbr) onStateClick(abbr);
          });

          setReady(true);
        });
      });

    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update color expression with smooth transition when sub-issue changes
  useEffect(() => {
    if (!mapRef.current || !ready) return;
    if (!mapRef.current.isStyleLoaded()) return;
    mapRef.current.setPaintProperty('states-fill', 'fill-color', COLOR_EXPR(selectedSubIssue));
  }, [selectedSubIssue, ready]);

  // Keep label ref in sync for tooltip
  useEffect(() => {
    const all = Object.values(CATEGORY_SUBISSUES).flat();
    const found = all.find((d) => d.id === selectedSubIssue);
    subIssueLabelRef.current = found ? found.label : selectedSubIssue;
  }, [selectedSubIssue]);

  if (noToken) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-slate-100">
        <div className="text-center max-w-sm p-8 bg-white rounded-2xl shadow-lg">
          <div className="text-4xl mb-4">🗺️</div>
          <h3 className="text-lg font-bold text-slate-800 mb-2">Mapbox Token Required</h3>
          <p className="text-sm text-slate-500 mb-4">
            Create a free account at <span className="font-mono text-blue-600">mapbox.com</span>, then add
            your public token to <span className="font-mono bg-slate-100 px-1 rounded">.env.local</span>:
          </p>
          <code className="block bg-slate-900 text-green-400 text-xs p-3 rounded-lg text-left">
            VITE_MAPBOX_TOKEN=pk.eyJ1...
          </code>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full" />;
}
