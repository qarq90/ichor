"use client";

import { use } from "react";
import Link from "next/link";
import { formatDistanceToNow, parseISO } from "date-fns";
import { BLOOD_GROUPS, COMPONENTS, COMPONENT_LABELS } from "@haema/shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { StockGrid } from "@/components/stock-grid";
import { Button } from "@/components/ui/button";
import { useBankRooms } from "@/context/socket-context";
import { ApiError } from "@/lib/api";
import { useBloodBank } from "@/lib/queries/blood-banks";

// TODO(ui): detail layout pending.
export function BankDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  useBankRooms([id]);
  const bank = useBloodBank(id);

  if (bank.isPending) return <p className="text-sm">Loading…</p>;
  if (bank.isError) {
    const notFound = bank.error instanceof ApiError && bank.error.status === 404;
    return (
      <div className="flex flex-col gap-3">
        <Alert variant="destructive">
          <AlertDescription>{notFound ? "This blood bank doesn't exist." : `Couldn't load it. (${bank.error.message})`}</AlertDescription>
        </Alert>
        <Link href="/blood-banks" className="text-sm underline">
          Back to all blood banks
        </Link>
      </div>
    );
  }

  const b = bank.data;
  const mapsUrl = `https://www.openstreetmap.org/?mlat=${b.latitude}&mlon=${b.longitude}#map=17/${b.latitude}/${b.longitude}`;

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h1 className="text-xl font-semibold">{b.name}</h1>
        <p className="text-sm">
          {b.address}, {b.city}
        </p>
        <p className="text-sm">
          {b.openingHours && <>{b.openingHours} · </>}
          {b.phone && <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a>} ·{" "}
          <a href={mapsUrl} target="_blank" rel="noreferrer">
            Directions
          </a>
        </p>
      </div>

      <Button nativeButton={false} render={<Link href={`/appointments/new?bankId=${b.id}`} />}>
        Book a donation here
      </Button>

      <Card>
        <CardHeader>
          <CardTitle>All components · {b.totalAvailable} units</CardTitle>
        </CardHeader>
        <CardContent>
          <StockGrid stock={b.stock} />
        </CardContent>
      </Card>

      {COMPONENTS.map((c) => (
        <Card key={c}>
          <CardHeader>
            <CardTitle>{COMPONENT_LABELS[c]}</CardTitle>
          </CardHeader>
          <CardContent>
            <StockGrid stock={b.stockByComponent[c]} />
          </CardContent>
        </Card>
      ))}

      <Card>
        <CardHeader>
          <CardTitle>Soonest expiry</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm">
            {BLOOD_GROUPS.filter((g) => b.nextExpiry[g]).map((g) => (
              <li key={g}>
                {g}: {formatDistanceToNow(parseISO(b.nextExpiry[g]!), { addSuffix: true })}
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <p className="text-xs">Call the blood bank to confirm stock before you travel.</p>
    </div>
  );
}
