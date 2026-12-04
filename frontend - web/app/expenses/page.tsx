"use client";

import { AppShell } from "@/src/components/AppShell";
import { useAuth } from "@/src/components/AuthProvider";
import { ExpenseCard } from "@/src/components/ExpenseCard";
import {
  calcTotals,
  deleteExpense,
  formatBRL,
  getExpenses,
  Expense,
} from "@/src/services/expenseService";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

const MONTHS = [
  "Janeiro","Fevereiro","Março","Abril","Maio","Junho",
  "Julho","Agosto","Setembro","Outubro","Novembro","Dezembro",
];

type VisibilityFilter = "ALL" | "SHARED" | "PERSONAL";
type TypeFilter = "ALL" | "SINGLE" | "INSTALLMENT" | "RECURRING";

function FilterGroup<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.8 }}>
        {label}
      </span>
      <div style={{ display: "flex", background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: 3, gap: 2 }}>
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => onChange(opt.value)}
            style={{
              padding: "5px 11px",
              borderRadius: 6,
              border: "none",
              cursor: "pointer",
              fontSize: 12,
              fontWeight: 600,
              background: value === opt.value ? "var(--primary)" : "transparent",
              color: value === opt.value ? "#fff" : "var(--text-subtle)",
              transition: "all 0.12s",
              whiteSpace: "nowrap",
            }}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function MiniCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="glass-card" style={{ padding: "12px 16px" }}>
      <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--text-muted)", margin: 0 }}>
        {label}
      </p>
      <p style={{ fontSize: 18, fontWeight: 700, margin: "6px 0 0", letterSpacing: -0.5, color }}>
        {formatBRL(value)}
      </p>
    </div>
  );
}

function ExpensesContent() {
  const router = useRouter();
  const { isLoading: authLoading } = useAuth();
  const now = new Date();

  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibility, setVisibility] = useState<VisibilityFilter>("ALL");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [search, setSearch] = useState("");

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getExpenses(year, month);
      setExpenses(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    if (!authLoading) fetchExpenses();
  }, [authLoading, fetchExpenses]);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este gasto?")) return;
    try {
      await deleteExpense(id);
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    } catch {
      alert("Não foi possível excluir.");
    }
  }

  function handleEdit(expense: Expense) {
    const params = new URLSearchParams({
      id: expense.id,
      description: expense.description,
      amount: expense.amount.toString(),
      visibility: expense.visibility,
      expenseType: expense.expenseType,
      installments: expense.installments?.toString() ?? "",
    });
    router.push(`/add?${params.toString()}`);
  }

  const filtered = expenses.filter((e) => {
    if (visibility !== "ALL" && e.visibility !== visibility) return false;
    if (typeFilter !== "ALL" && e.expenseType !== typeFilter) return false;
    if (search && !e.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totals = calcTotals(filtered);

  return (
    <div style={{ padding: "32px 32px 80px", minHeight: "100vh" }}>
      {/* Title */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: -0.5 }}>Gastos</h1>
      </div>

      {/* Month / Year navigation */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <button
            onClick={() => setYear((y) => y - 1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", fontSize: 20, padding: 0, lineHeight: 1 }}
          >
            ‹
          </button>
          <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", minWidth: 38, textAlign: "center" }}>{year}</span>
          <button
            onClick={() => setYear((y) => y + 1)}
            style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)", fontSize: 20, padding: 0, lineHeight: 1 }}
          >
            ›
          </button>
        </div>

        <div style={{ flex: 1, display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
          {MONTHS.map((m, i) => {
            const idx = i + 1;
            const active = month === idx;
            return (
              <button
                key={idx}
                onClick={() => setMonth(idx)}
                style={{
                  flexShrink: 0,
                  padding: "6px 12px",
                  borderRadius: 20,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                  background: active ? "var(--primary)" : "rgba(255,255,255,0.08)",
                  color: active ? "#fff" : "var(--text-subtle)",
                  boxShadow: active ? "0 2px 12px var(--primary-glow)" : "none",
                  transition: "all 0.15s",
                }}
              >
                {m.substring(0, 3)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters row */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
        <FilterGroup
          label="Visibilidade"
          value={visibility}
          onChange={setVisibility}
          options={[
            { value: "ALL", label: "Todos" },
            { value: "SHARED", label: "Casal" },
            { value: "PERSONAL", label: "Pessoal" },
          ]}
        />

        <FilterGroup
          label="Tipo"
          value={typeFilter}
          onChange={setTypeFilter}
          options={[
            { value: "ALL", label: "Todos" },
            { value: "SINGLE", label: "Único" },
            { value: "INSTALLMENT", label: "Parcelado" },
            { value: "RECURRING", label: "Permanente" },
          ]}
        />

        <input
          className="input-glass"
          placeholder="🔍  Buscar descrição..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ height: 36, padding: "0 14px", fontSize: 13, flex: "1 1 180px", minWidth: 140 }}
        />
      </div>

      {/* Summary strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 24 }}>
        <MiniCard label="Casal" value={totals.shared} color="#7b6cf8" />
        <MiniCard label="Pessoal" value={totals.personal} color="#60a5fa" />
        <MiniCard label="Custo Real" value={totals.real} color="#34d399" />
      </div>

      {/* Result count */}
      {!loading && (
        <p style={{ fontSize: 12, color: "var(--text-muted)", margin: "0 0 14px" }}>
          {filtered.length} {filtered.length === 1 ? "lançamento" : "lançamentos"}
          {filtered.length !== expenses.length && ` (${expenses.length} no mês)`}
        </p>
      )}

      {/* List */}
      {loading ? (
        <p style={{ color: "var(--text-subtle)", textAlign: "center", paddingTop: 40 }}>Carregando...</p>
      ) : filtered.length === 0 ? (
        <p style={{ color: "var(--text-muted)", textAlign: "center", paddingTop: 40 }}>Nenhum gasto encontrado.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.map((e) => (
            <ExpenseCard key={e.id} expense={e} onEdit={handleEdit} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {/* FAB */}
      <button
        onClick={() => router.push("/add")}
        style={{
          position: "fixed",
          bottom: 28,
          right: 28,
          width: 56,
          height: 56,
          borderRadius: 28,
          background: "var(--primary)",
          border: "none",
          cursor: "pointer",
          fontSize: 26,
          color: "#fff",
          boxShadow: "0 4px 20px var(--primary-glow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        title="Novo gasto"
      >
        +
      </button>
    </div>
  );
}

export default function ExpensesPage() {
  return (
    <AppShell>
      <ExpensesContent />
    </AppShell>
  );
}
