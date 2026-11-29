import { COMPONENT_LABELS, URGENCY_LABELS, type Component, type RequestStatus, type Urgency } from "@haema/shared";

const STATUS_LABELS: Record<RequestStatus, string> = {
  pending: "Waiting for blood bank review",
  approved: "Approved",
  fulfilled: "Fulfilled",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

// TODO(ui): badge styling pending; plain text labels for now.
export function StatusLabel({ status }: { status: RequestStatus }) {
  return <span className="text-sm">{STATUS_LABELS[status]}</span>;
}

export function UrgencyLabel({ urgency }: { urgency: Urgency }) {
  return <span className={urgency === "normal" ? "text-sm" : "text-sm font-semibold"}>{URGENCY_LABELS[urgency]}</span>;
}

export function NeedLabel({ unitsNeeded, component, bloodGroup }: { unitsNeeded: number; component: Component; bloodGroup: string }) {
  return (
    <span>
      {unitsNeeded} {unitsNeeded === 1 ? "unit" : "units"} of {bloodGroup} {COMPONENT_LABELS[component].toLowerCase()}
    </span>
  );
}
