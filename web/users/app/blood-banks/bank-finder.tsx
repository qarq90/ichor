"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { BLOOD_GROUPS, type BloodGroup } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StockGrid } from "@/components/stock-grid";
import { Pager } from "@/components/pager";
import { useBankRooms } from "@/context/socket-context";
import { useMe } from "@/lib/queries/me";
import { useBloodBanks } from "@/lib/queries/blood-banks";

// Leaflet touches `window` on import, so the map only loads in the browser.
const BankMap = dynamic(() => import("@/components/bank-map").then((m) => m.BankMap), {
  ssr: false,
  loading: () => <div className="h-80 w-full" aria-busy="true" />,
});

const ALL = "all";
const groupItems = [{ value: ALL, label: "All groups" }, ...BLOOD_GROUPS.map((g) => ({ value: g, label: g }))];

type Point = { latitude: number; longitude: number };

// TODO(ui): finder layout pending; map above a plain list for now.
export function BankFinder() {
  const me = useMe();
  const profile = me.data?.profile;
  const profilePoint: Point | null =
    profile?.latitude != null && profile.longitude != null
      ? { latitude: profile.latitude, longitude: profile.longitude }
      : null;

  const [devicePoint, setDevicePoint] = useState<Point | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(null);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // A location the user just shared wins over the one saved in their profile.
  const point = devicePoint ?? profilePoint;
  const banks = useBloodBanks({ point, bloodGroup, page });
  useBankRooms(banks.data?.data.map((b) => b.id) ?? []);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setLocationError("This browser can't share location.");
      return;
    }
    setLocating(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setDevicePoint({ latitude: coords.latitude, longitude: coords.longitude });
        setPage(1);
        setLocating(false);
      },
      () => {
        setLocationError("Location permission was denied. Showing banks in alphabetical order.");
        setLocating(false);
      },
      { timeout: 10_000 },
    );
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field className="w-44">
          <FieldLabel htmlFor="group-filter">Blood group in stock</FieldLabel>
          <Select
            items={groupItems}
            value={bloodGroup ?? ALL}
            onValueChange={(v) => {
              setBloodGroup(v === ALL || v === null ? null : (v as BloodGroup));
              setPage(1);
            }}
          >
            <SelectTrigger id="group-filter">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {groupItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Button variant="outline" onClick={locate} disabled={locating}>
          {locating ? "Locating…" : point ? "Use my current location" : "Sort by distance from me"}
        </Button>
        <span className="text-sm">
          {devicePoint ? "Sorted by distance from you" : profilePoint ? "Sorted by distance from your saved location" : ""}
        </span>
      </div>
      {locationError && <p className="text-sm text-destructive">{locationError}</p>}

      {banks.isError ? (
        <Alert variant="destructive">
          <AlertDescription>Couldn&apos;t load blood banks. Is the API running? ({banks.error.message})</AlertDescription>
        </Alert>
      ) : banks.isPending ? (
        <p className="text-sm">Loading…</p>
      ) : (
        <>
          <BankMap banks={banks.data.data} me={point} selectedId={selectedId} onSelect={setSelectedId} />

          {banks.data.data.length === 0 && (
            <p>{bloodGroup ? `No blood bank has ${bloodGroup} in stock right now.` : "No blood banks found."}</p>
          )}

          <ul className="flex flex-col gap-3">
            {banks.data.data.map((b) => (
              <li key={b.id}>
                <Card
                  className={b.id === selectedId ? "ring-2" : undefined}
                  onMouseEnter={() => setSelectedId(b.id)}
                >
                  <CardHeader>
                    <CardTitle>
                      <Link href={`/blood-banks/${b.id}`}>{b.name}</Link>
                    </CardTitle>
                    <CardDescription>
                      {b.address}, {b.city}
                      {b.distanceKm !== null && ` · ${b.distanceKm} km`}
                      {b.openingHours && ` · ${b.openingHours}`}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <StockGrid stock={b.stock} highlight={bloodGroup} />
                  </CardContent>
                </Card>
              </li>
            ))}
          </ul>
          <Pager meta={banks.data.meta} onPage={setPage} />
        </>
      )}
      <p className="text-xs">
        Stock shows units ready to issue. Call the blood bank to confirm before you travel.
      </p>
    </div>
  );
}
