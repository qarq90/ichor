import { BLOOD_GROUPS, stockLevel, type StockByGroup } from "@haema/shared";

const LEVEL_TEXT = { out: "None", low: "Low", ok: "OK" } as const;

// TODO(ui): stock visual design pending; plain grid with text levels for now.
export function StockGrid({ stock, highlight }: { stock: StockByGroup; highlight?: string | null }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr>
          {BLOOD_GROUPS.map((g) => (
            <th key={g} scope="col" className={g === highlight ? "font-bold underline" : "font-medium"}>
              {g}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        <tr>
          {BLOOD_GROUPS.map((g) => (
            <td key={g} className="text-center">
              <div>{stock[g]}</div>
              <div className="text-xs">{LEVEL_TEXT[stockLevel(stock[g])]}</div>
            </td>
          ))}
        </tr>
      </tbody>
    </table>
  );
}
