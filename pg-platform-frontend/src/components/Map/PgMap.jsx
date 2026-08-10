import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Link } from 'react-router-dom';

// Import Leaflet styles directly
import 'leaflet/dist/leaflet.css';

// Fix Vite asset mapping issue for default Leaflet marker icons
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Helper component to programmatically pan/zoom map when center changes
function ChangeMapView({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, map]);
  return null;
}

export default function PgMap({ listings = [], center = [12.9716, 77.5946], radius = 2000, showRadius = false }) {
  
  // Custom Icon for listings
  const getMarkerIcon = (gender) => {
    let color = '#8b5cf6'; // default purple
    if (gender === 'BOYS') color = '#3b82f6'; // blue
    if (gender === 'GIRLS') color = '#ec4899'; // pink
    if (gender === 'CO_ED') color = '#10b981'; // green

    // SVG Marker pin
    const svgHtml = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="${color}" class="w-8 h-8">
        <path fill-rule="evenodd" d="M11.54 22.351l.07.04.02.008a.75.75 0 00.74 0l.02-.008.07-.04c.583-.33 1.361-.774 2.209-1.34 1.737-1.163 3.528-2.618 4.962-4.293C21.1 14.99 22 13.181 22 11c0-5.523-4.477-10-10-10S2 5.477 2 11c0 2.18.9 3.99 2.428 5.717 1.434 1.675 3.225 3.13 4.962 4.293a31.29 31.29 0 002.15 1.308zM12 14a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
      </svg>
    `;

    return L.divIcon({
      html: svgHtml,
      className: 'custom-marker-icon',
      iconSize: [30, 30],
      iconAnchor: [15, 30],
    });
  };

  return (
    <div className="w-full h-full relative rounded-2xl overflow-hidden shadow-2xl border border-gray-100">
      <MapContainer
        center={center}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <ChangeMapView center={center} />

        {/* Radius indicator circle */}
        {showRadius && center && (
          <Circle
            center={center}
            radius={radius}
            pathOptions={{ fillColor: '#8b5cf6', fillOpacity: 0.1, color: '#8b5cf6', weight: 1.5 }}
          />
        )}

        {/* Center Marker */}
        {showRadius && center && (
          <Marker position={center}>
            <Popup>
              <div className="text-center font-medium">Search Center</div>
            </Popup>
          </Marker>
        )}

        {/* PG Listings Markers */}
        {listings.map((pg) => {
          if (!pg.latitude || !pg.longitude) return null;
          return (
            <Marker
              key={pg.id}
              position={[pg.latitude, pg.longitude]}
              icon={getMarkerIcon(pg.genderType)}
            >
              <Popup>
                <div className="w-56 p-1">
                  {pg.photos && pg.photos.length > 0 ? (
                    <img
                      src={pg.photos[0].photoUrl}
                      alt={pg.name}
                      className="w-full h-24 object-cover rounded-lg mb-2"
                    />
                  ) : (
                    <div className="w-full h-24 bg-gray-200 rounded-lg mb-2 flex items-center justify-center text-xs text-gray-500">
                      No Images Available
                    </div>
                  )}
                  <h4 className="font-bold text-gray-800 text-sm leading-tight truncate">{pg.name}</h4>
                  <p className="text-gray-500 text-xs mb-1 truncate">{pg.address}</p>
                  
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-purple-600 font-extrabold text-xs">
                      ₹{pg.rentMin?.toLocaleString()} - ₹{pg.rentMax?.toLocaleString()}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                      pg.genderType === 'BOYS' ? 'bg-blue-100 text-blue-800' :
                      pg.genderType === 'GIRLS' ? 'bg-pink-100 text-pink-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {pg.genderType}
                    </span>
                  </div>
                  
                  <hr className="my-2 border-gray-100" />
                  
                  <Link
                    to={`/listings/${pg.id}`}
                    className="block text-center bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-1.5 rounded-md transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
