"use client";

import { formatBRL } from "@/src/services/expenseService";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

interface Props {
  shared: number;
  personal: number;
  real: number;
}

const COLORS = ["#7b6cf8", "#60a5fa"];

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const { name, value, payload: { fill } } = payload[0];
  return (
    <div
      style={{
        background: "#0f1320",
        border: "1px solid rgba(255,255,255,0.12)",
        borderRadius: 10,
        padding: "10px 14px",
        fontSize: 12,
      }}
    >
      <p style={{ color: "#fff", margin: 0, fontWeight: 700 }}>{name}</p>
      <p style={{ color: fill, margin: "4px 0 0" }}>{formatBRL(value)}</p>
    </div>
  );
}

export function MonthlyBreakdownChart({ shared, personal, real }: Props) {
  const data = [
    { name: "Casal", value: shared },
    { name: "Pessoal", value: personal },
  ].filter((d) => d.value > 0);

  return (
    <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <p style={{ fontSize: 12, fontWeight: 700, color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: 0.9, margin: "0 0 16px" }}>
        Distribuição do Mês
      </p>

      {data.length === 0 ? (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Sem dados</p>
        </div>
      ) : (
        <>
          {/* Donut */}
          <div style={{ flex: 1, minHeight: 0, position: "relative" }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius="52%"
                  outerRadius="78%"
                  dataKey="value"
                  paddingAngle={3}
                  startAngle={90}
                  endAngle={-270}
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Center label */}
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center",
                pointerEvents: "none",
              }}
            >
              <p style={{ fontSize: 10, color: "var(--text-subtle)", margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.5 }}>
                Real
              </p>
              <p style={{ fontSize: 16, fontWeight: 700, color: "#34d399", margin: "3px 0 0", letterSpacing: -0.5 }}>
                {formatBRL(real)}
              </p>
            </div>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", gap: 14, justifyContent: "center", marginTop: 10 }}>
            {data.map((d, i) => (
              <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div style={{ width: 9, height: 9, borderRadius: 2, background: COLORS[i] }} />
                <span style={{ fontSize: 11, color: "var(--text-subtle)", fontWeight: 600 }}>
                  {d.name}: {formatBRL(d.value)}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
