"use client";

import { useState } from "react";
import Link from "next/link";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { BLOOD_GROUPS, LOW_STOCK_THRESHOLD } from "@haema/shared";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";
import { BankSelect } from "@/components/bank-select";
import { LoadError, Loading } from "@/components/query-state";
import { formatIstDateTime } from "@/lib/format";
import { APPOINTMENT_STATUS_LABELS } from "@/lib/labels";
import { useDashboard } from "@/lib/queries/admin";

// Uses the theme's default chart tokens; final colours are part of the pending UI design.
const chartConfig = {
  available: { label: "Available", color: "var(--chart-1)" },
  expiring: { label: "Expiring in 3 days", color: "var(--chart-2)" },
} satisfies ChartConfig;

// TODO(ui): dashboard design pending; plain cards and a default bar chart.
export function Dashboard() {
  const [bankId, setBankId] = useState<string | null>(null);
  const q = useDashboard(bankId);

  return (
    <div className="flex flex-col gap-4">
      <BankSelect id="dash-bank" value={bankId} onChange={setBankId} allowAll />
      {q.isPending ? (
        <Loading />
      ) : q.isError ? (
        <LoadError error={q.error} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <CardDescription>Available units</CardDescription>
                <CardTitle>{q.data.totalAvailable}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Expiring within 3 days</CardDescription>
                <CardTitle>
                  <Link href="/inventory?expiring=3">{q.data.expiringSoon.total}</Link>
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Requests awaiting review</CardDescription>
                <CardTitle>
                  <Link href="/requests?status=pending">{q.data.openRequests.pending}</Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm">
                {q.data.openRequests.critical} critical · {q.data.openRequests.urgent} urgent open
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardDescription>Today&apos;s appointments</CardDescription>
                <CardTitle>
                  <Link href="/appointments">{q.data.todaysAppointments.length}</Link>
                </CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Stock by blood group</CardTitle>
              <CardDescription>
                Low stock (under {LOW_STOCK_THRESHOLD}):{" "}
                {q.data.lowStockGroups.length ? q.data.lowStockGroups.join(", ") : "none"}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart
                  data={BLOOD_GROUPS.map((g) => ({
                    group: g,
                    available: q.data.stock[g],
                    expiring: q.data.expiringSoon.byGroup[g],
                  }))}
                >
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="group" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} width={32} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="available" fill="var(--color-available)" radius={4} />
                  <Bar dataKey="expiring" fill="var(--color-expiring)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Today&apos;s appointments</CardTitle>
            </CardHeader>
            <CardContent>
              {q.data.todaysAppointments.length === 0 ? (
                <p className="text-sm">None today.</p>
              ) : (
                <ul className="text-sm">
                  {q.data.todaysAppointments.map((a) => (
                    <li key={a.id} className="border-b py-1">
                      {formatIstDateTime(a.startsAt)} · {a.donor.firstName ?? a.donor.email} ({a.donor.bloodGroup ?? "?"}) ·{" "}
                      {a.bankName} · {APPOINTMENT_STATUS_LABELS[a.status]}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
