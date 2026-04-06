"use client";

import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

/**
 * FIX: Leaflet default icon issue in Next.js
 * We check if window is defined to ensure this only runs in the browser.
 */
if (typeof window !== "undefined") {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl:
      "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

export default function JourneyMap({ points }) {
  // Safety check: if no points are provided, don't render anything
  if (!points || points.length === 0) return null;

  const path = points.map((p) => p.position);
  const mapCenter = points[0].position;

  return (
    <div className="rounded-3xl overflow-hidden border border-[#CBD5E1] shadow-sm">
      <MapContainer
        center={mapCenter}
        zoom={6}
        scrollWheelZoom={false}
        style={{ height: "420px", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {points.map((point, idx) => (
          <Marker key={idx} position={point.position}>
            <Popup>
              <span className="font-medium text-[#1F7A63]">{point.label}</span>
            </Popup>
          </Marker>
        ))}

        {path.length > 1 && (
          <Polyline
            positions={path}
            pathOptions={{
              color: "#1F7A63",
              weight: 3,
              opacity: 0.7,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
