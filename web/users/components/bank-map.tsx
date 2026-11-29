"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from "react-leaflet";
import type { LatLngBoundsExpression } from "leaflet";
import type { BloodBankDTO } from "@haema/shared";

type BankMapProps = {
  banks: BloodBankDTO[];
  me: { latitude: number; longitude: number } | null;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/** Keeps every bank (and the user) in view as results change. */
function FitBounds({ banks, me }: Pick<BankMapProps, "banks" | "me">) {
  const map = useMap();
  useEffect(() => {
    const points: [number, number][] = banks.map((b) => [b.latitude, b.longitude]);
    if (me) points.push([me.latitude, me.longitude]);
    if (points.length === 0) return;
    map.fitBounds(points as LatLngBoundsExpression, { padding: [32, 32], maxZoom: 14 });
  }, [map, banks, me]);
  return null;
}

// CircleMarkers avoid Leaflet's image-based marker icons, which bundlers don't resolve.
// TODO(ui): marker styling pending.
export function BankMap({ banks, me, selectedId, onSelect }: BankMapProps) {
  const center: [number, number] = me
    ? [me.latitude, me.longitude]
    : banks[0]
      ? [banks[0].latitude, banks[0].longitude]
      : [20.5937, 78.9629]; // India

  return (
    // relative z-0: contain Leaflet's z-index 400+ panes so dropdowns and dialogs render above the map.
    <MapContainer center={center} zoom={12} scrollWheelZoom={false} className="relative z-0 h-80 w-full">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitBounds banks={banks} me={me} />
      {me && (
        <CircleMarker center={[me.latitude, me.longitude]} radius={6} pathOptions={{ weight: 2, fillOpacity: 0.2 }}>
          <Popup>You (approximate)</Popup>
        </CircleMarker>
      )}
      {banks.map((b) => (
        <CircleMarker
          key={b.id}
          center={[b.latitude, b.longitude]}
          radius={b.id === selectedId ? 11 : 8}
          pathOptions={{ weight: b.id === selectedId ? 4 : 2, fillOpacity: 0.6 }}
          eventHandlers={{ click: () => onSelect(b.id) }}
        >
          <Popup>
            <strong>{b.name}</strong>
            <br />
            {b.totalAvailable} units available
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
