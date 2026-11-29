"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { COMPONENT_LABELS, EXPIRING_SOON_DAYS, type BloodGroup, type Component, type UnitStatus } from "@haema/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BankSelect, OptionSelect } from "@/components/bank-select";
import { LoadError, Loading, MutationError } from "@/components/query-state";
import { Pager } from "@/components/pager";
import { formatIstDateTime } from "@/lib/format";
import { UNIT_STATUS_LABELS, bloodGroupOptions, componentOptions, unitStatusOptions } from "@/lib/labels";
import { useAddInventory, useDiscardInventory, useInventory, useIssueInventory } from "@/lib/queries/admin";

type StockForm = { bankId: string | null; bloodGroup: BloodGroup | null; component: Component | null; quantity: string };
const emptyForm: StockForm = { bankId: null, bloodGroup: null, component: null, quantity: "1" };

/** Shared fields for the add and issue forms. */
function StockFields({ prefix, form, set }: { prefix: string; form: StockForm; set: (f: Partial<StockForm>) => void }) {
  return (
    <>
      <BankSelect id={`${prefix}-bank`} value={form.bankId} onChange={(bankId) => set({ bankId })} />
      <OptionSelect id={`${prefix}-group`} label="Blood group" value={form.bloodGroup} options={bloodGroupOptions} onChange={(bloodGroup) => set({ bloodGroup })} />
      <OptionSelect id={`${prefix}-component`} label="Component" value={form.component} options={componentOptions} onChange={(component) => set({ component })} />
      <Field className="w-24">
        <FieldLabel htmlFor={`${prefix}-qty`}>Units</FieldLabel>
        <Input id={`${prefix}-qty`} type="number" min={1} max={50} value={form.quantity} onChange={(e) => set({ quantity: e.target.value })} />
      </Field>
    </>
  );
}

function AddUnitsCard() {
  const add = useAddInventory();
  const [form, setForm] = useState<StockForm>(emptyForm);
  const [collectedAt, setCollectedAt] = useState("");
  const ready = form.bankId && form.bloodGroup && form.component && Number(form.quantity) > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add units</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-3">
        <StockFields prefix="add" form={form} set={(f) => setForm((s) => ({ ...s, ...f }))} />
        <Field className="w-56">
          <FieldLabel htmlFor="add-collected">Collected (empty = now)</FieldLabel>
          <Input id="add-collected" type="datetime-local" value={collectedAt} onChange={(e) => setCollectedAt(e.target.value)} />
        </Field>
        <Button
          disabled={!ready || add.isPending}
          onClick={() =>
            add.mutate(
              {
                bankId: form.bankId!,
                bloodGroup: form.bloodGroup!,
                component: form.component!,
                quantity: Number(form.quantity),
                // datetime-local is the admin's local time; the browser converts it to an instant.
                collectedAt: (collectedAt ? new Date(collectedAt) : new Date()).toISOString(),
              },
              { onSuccess: () => setForm(emptyForm) },
            )
          }
        >
          {add.isPending ? "Adding…" : "Add"}
        </Button>
        {add.isSuccess && <span className="text-sm">Added {add.data.added} unit(s). Expiry set from shelf life.</span>}
        <MutationError error={add.error} />
      </CardContent>
    </Card>
  );
}

function IssueUnitsCard() {
  const issue = useIssueInventory();
  const [form, setForm] = useState<StockForm>(emptyForm);
  const ready = form.bankId && form.bloodGroup && form.component && Number(form.quantity) > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Issue units (first-expiring first)</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap items-end gap-3">
        <StockFields prefix="issue" form={form} set={(f) => setForm((s) => ({ ...s, ...f }))} />
        <Button
          disabled={!ready || issue.isPending}
          onClick={() =>
            issue.mutate({ bankId: form.bankId!, bloodGroup: form.bloodGroup!, component: form.component!, quantity: Number(form.quantity) })
          }
        >
          {issue.isPending ? "Issuing…" : "Issue"}
        </Button>
        {issue.isSuccess && <span className="text-sm">Issued {issue.data.issued.length} unit(s).</span>}
        <MutationError error={issue.error} />
      </CardContent>
    </Card>
  );
}

// TODO(ui): inventory layout pending.
export function InventoryView() {
  const initialExpiring = useSearchParams().get("expiring");
  const [bankId, setBankId] = useState<string | null>(null);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(null);
  const [component, setComponent] = useState<Component | null>(null);
  const [status, setStatus] = useState<UnitStatus | null>("available");
  const [expiringOnly, setExpiringOnly] = useState(initialExpiring !== null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [reason, setReason] = useState("");

  const units = useInventory({
    bankId,
    bloodGroup,
    component,
    status: expiringOnly ? null : status,
    expiringWithinDays: expiringOnly ? EXPIRING_SOON_DAYS : null,
    page,
  });
  const discard = useDiscardInventory();
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(1);
    setSelected(new Set());
  };
  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <AddUnitsCard />
      <IssueUnitsCard />

      <div className="flex flex-wrap items-end gap-3">
        <BankSelect id="f-bank" value={bankId} onChange={resetPage(setBankId)} allowAll />
        <OptionSelect id="f-group" label="Blood group" value={bloodGroup} options={bloodGroupOptions} onChange={resetPage(setBloodGroup)} anyLabel="All groups" />
        <OptionSelect id="f-component" label="Component" value={component} options={componentOptions} onChange={resetPage(setComponent)} anyLabel="All components" />
        {!expiringOnly && (
          <OptionSelect id="f-status" label="Status" value={status} options={unitStatusOptions} onChange={resetPage(setStatus)} anyLabel="Any status" />
        )}
        <label className="flex items-center gap-2 text-sm">
          <Checkbox checked={expiringOnly} onCheckedChange={(v) => resetPage(setExpiringOnly)(v === true)} />
          Expiring within {EXPIRING_SOON_DAYS} days
        </label>
      </div>

      {units.isPending ? (
        <Loading />
      ) : units.isError ? (
        <LoadError error={units.error} />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-8">
                  <span className="sr-only">Select</span>
                </TableHead>
                <TableHead>Group</TableHead>
                <TableHead>Component</TableHead>
                <TableHead>Bank</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Collected</TableHead>
                <TableHead>Expires</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units.data.data.map((u) => {
                const discardable = u.status === "available" || u.status === "expired";
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      {discardable && (
                        <Checkbox aria-label={`Select ${u.bloodGroup} ${COMPONENT_LABELS[u.component]} unit`} checked={selected.has(u.id)} onCheckedChange={() => toggle(u.id)} />
                      )}
                    </TableCell>
                    <TableCell>{u.bloodGroup}</TableCell>
                    <TableCell>{COMPONENT_LABELS[u.component]}</TableCell>
                    <TableCell>{u.bankName}</TableCell>
                    <TableCell>{UNIT_STATUS_LABELS[u.status]}</TableCell>
                    <TableCell>{formatIstDateTime(u.collectedAt)}</TableCell>
                    <TableCell>{formatIstDateTime(u.expiresAt)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {units.data.data.length === 0 && <p className="text-sm">No units match.</p>}
          <Pager meta={units.data.meta} onPage={setPage} />

          <div className="flex flex-wrap items-end gap-3">
            <Field className="w-72">
              <FieldLabel htmlFor="discard-reason">Discard reason</FieldLabel>
              <Input id="discard-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. damaged bag" />
            </Field>
            <Button
              variant="destructive"
              disabled={selected.size === 0 || reason.trim().length < 3 || discard.isPending}
              onClick={() => {
                if (!window.confirm(`Discard ${selected.size} unit(s)? This can't be undone.`)) return;
                discard.mutate({ unitIds: [...selected], reason }, { onSuccess: () => { setSelected(new Set()); setReason(""); } });
              }}
            >
              Discard {selected.size || ""} selected
            </Button>
            <MutationError error={discard.error} />
          </div>
        </>
      )}
    </div>
  );
}
