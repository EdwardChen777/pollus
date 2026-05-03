import { useEffect, useRef } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { states } from '../data/mockData';

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const GEOJSON_URL =
  'https://raw.githubusercontent.com/PublicaMundi/MappingAPI/master/data/geojson/us-states.json';

const NAME_TO_ABBR = Object.fromEntries(
  Object.entries(states).map(([abbr, s]) => [s.name, abbr])
);

const COLOR_EXPR = [
  'interpolate', ['linear'], ['get', 'score'],
  0, '#eff6ff', 20, '#bfdbfe', 40, '#fecaca', 65, '#ef4444', 85, '#b91c1c', 100, '#7f1d1d',
];

// stateScores: { [stateAbbr]: 0-100 }
export default function MiniChoropleth({ stateScores }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!TOKEN || !containerRef.current || mapRef.current) return;

    fetch(GEOJSON_URL)
      .then((r) => r.json())
      .then((base) => {
        const enriched = {
          ...base,
          features: base.features.map((f) => ({
            ...f,
            properties: {
              ...f.properties,
              score: stateScores[NAME_TO_ABBR[f.properties.name]] ?? 50,
            },
          })),
        };

        mapboxgl.accessToken = TOKEN;
        const map = new mapboxgl.Map({
          container: containerRef.current,
          style: 'mapbox://styles/mapbox/light-v11',
          center: [-98, 38],
          zoom: 2.8,
          interactive: false,
          attributionControl: false,
        });
        mapRef.current = map;

        map.on('load', () => {
          map.addSource('states', { type: 'geojson', data: enriched });
          map.addLayer({
            id: 'states-fill', type: 'fill', source: 'states',
            paint: { 'fill-color': COLOR_EXPR, 'fill-opacity': 0.85 },
          });
          map.addLayer({
            id: 'states-border', type: 'line', source: 'states',
            paint: { 'line-color': '#ffffff', 'line-width': 0.8 },
          });
        });
      });

    return () => {
      if (mapRef.current) { mapRef.current.remove(); mapRef.current = null; }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!TOKEN) {
    return (
      <div className="w-full h-full bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">
        Add Mapbox token to see the map
      </div>
    );
  }

  return <div ref={containerRef} className="w-full h-full rounded-xl overflow-hidden" />;
}
