"use client";

import { formatBRL } from "@/src/services/expenseService";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export interface MonthlyDataPoint {
  month: string;
  shared: number;
  personal: number;
  real: number;
}

interface Props {
  data: MonthlyDataPoint[];
  year: number;
  onYearChange: (year: number) => void;
}

const TICK = { fill: "rgba(255,255,255,0.35)", fontSize: 11 };

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "#0f1320",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 10,
        padding: "10px 14px",
        minWidth: 160,
      }}
    >
      <p style={{ fontWeight: 700, fontSize: 13, color: "#fff", margin: "0 0 8px" }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ color: p.color ?? p.stroke, fontSize: 12, margin: "3px 0" }}>
          {p.name}: {formatBRL(p.value)}
        </p>
      ))}
    </div>
  );
}

function yAxisFormatter(v: number) {
  if (v === 0) return "R$0";
  if (v >= 1000) return `R$${(v / 1000).toFixed(0)}k`;
  return `R$${v}`;
}

export function MonthlyTrendChart({ data, year, onYearChange }: Props) {
  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: 0.9, margin: 0 }}>
          Tendência Mensal
        </p>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            onClick={() => onYearChange(year - 1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", fontSize: 18, lineHeight: 1, padding: 0 }}
          >
            ‹
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", minWidth: 36, textAlign: "center" }}>{year}</span>
          <button
            onClick={() => onYearChange(year + 1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", fontSize: 18, lineHeight: 1, padding: 0 }}
          >
            ›
          </button>
        </div>
      </div>

      {/* Chart */}
      <div style={{ flex: 1, minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
            <XAxis dataKey="month" tick={TICK} axisLine={false} tickLine={false} />
            <YAxis
              tick={TICK}
              axisLine={false}
              tickLine={false}
              tickFormatter={yAxisFormatter}
              width={52}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend
              wrapperStyle={{ fontSize: 11, color: "rgba(255,255,255,0.45)", paddingTop: 8 }}
            />
            <Bar dataKey="shared" name="Casal" fill="#7b6cf8" radius={[3, 3, 0, 0]} maxBarSize={18} />
            <Bar dataKey="personal" name="Pessoal" fill="#60a5fa" radius={[3, 3, 0, 0]} maxBarSize={18} />
            <Line
              dataKey="real"
              name="Custo Real"
              stroke="#34d399"
              dot={false}
              strokeWidth={2}
              strokeDasharray="4 2"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
