"use client";

import { AppShell } from "@/src/components/AppShell";
import { useAuth } from "@/src/components/AuthProvider";
import { MonthlyBreakdownChart } from "@/src/components/charts/MonthlyBreakdownChart";
import { MonthlyTrendChart, MonthlyDataPoint } from "@/src/components/charts/MonthlyTrendChart";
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

const MONTHS_SHORT = ["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];

function SummaryCard({
  label,
  value,
  color,
  subtitle,
}: {
  label: string;
  value: number;
  color: string;
  subtitle?: string;
}) {
  return (
    <div className="glass-card" style={{ padding: "20px 22px" }}>
      <p style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: 0.9, color: "var(--text-subtle)", margin: 0 }}>
        {label}
      </p>
      {subtitle && (
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: "2px 0 0" }}>{subtitle}</p>
      )}
      <p style={{ fontSize: 26, fontWeight: 700, margin: "10px 0 0", letterSpacing: -0.8, color }}>
        {formatBRL(value)}
      </p>
    </div>
  );
}

function DashboardContent() {
  const router = useRouter();
  const { isLoading: authLoading } = useAuth();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  const [currentExpenses, setCurrentExpenses] = useState<Expense[]>([]);
  const [trendData, setTrendData] = useState<MonthlyDataPoint[]>([]);
  const [chartYear, setChartYear] = useState(currentYear);
  const [loading, setLoading] = useState(true);
  const [trendLoading, setTrendLoading] = useState(true);

  const fetchCurrent = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getExpenses(currentYear, currentMonth);
      setCurrentExpenses(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [currentYear, currentMonth]);

  const fetchTrend = useCallback(async (year: number) => {
    setTrendLoading(true);
    try {
      const results = await Promise.all(
        Array.from({ length: 12 }, (_, i) => getExpenses(year, i + 1))
      );
      setTrendData(
        results.map((expenses, i) => {
          const t = calcTotals(expenses);
          return { month: MONTHS_SHORT[i], shared: t.shared, personal: t.personal, real: t.real };
        })
      );
    } catch (e) {
      console.error(e);
    } finally {
      setTrendLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) fetchCurrent();
  }, [authLoading, fetchCurrent]);

  useEffect(() => {
    if (!authLoading) fetchTrend(chartYear);
  }, [authLoading, chartYear, fetchTrend]);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este gasto?")) return;
    try {
      await deleteExpense(id);
      setCurrentExpenses((prev) => prev.filter((e) => e.id !== id));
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

  const totals = calcTotals(currentExpenses);
  const monthLabel = now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const recent = currentExpenses.slice(0, 5);

  return (
    <div style={{ padding: "32px 32px 60px", minHeight: "100vh" }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: "var(--text-subtle)", margin: 0, textTransform: "capitalize" }}>
          {monthLabel}
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, margin: "4px 0 0", letterSpacing: -0.5 }}>
          Dashboard
        </h1>
      </div>

      {/* Summary cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 24 }}>
        <SummaryCard label="Total do Casal" value={totals.shared} color="#7b6cf8" />
        <SummaryCard label="Meus Gastos" value={totals.personal} color="#60a5fa" />
        <SummaryCard label="Custo Real" value={totals.real} color="#34d399" subtitle="Pessoal + 50% Casal" />
      </div>

      {/* Charts row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16, marginBottom: 28 }}>
        <div className="glass-card" style={{ padding: 24, height: 300 }}>
          {trendLoading ? (
            <p style={{ color: "var(--text-subtle)", fontSize: 13, margin: 0 }}>Carregando gráfico...</p>
          ) : (
            <MonthlyTrendChart data={trendData} year={chartYear} onYearChange={setChartYear} />
          )}
        </div>

        <div className="glass-card" style={{ padding: 24, height: 300 }}>
          {loading ? (
            <p style={{ color: "var(--text-subtle)", fontSize: 13, margin: 0 }}>Carregando...</p>
          ) : (
            <MonthlyBreakdownChart shared={totals.shared} personal={totals.personal} real={totals.real} />
          )}
        </div>
      </div>

      {/* Recent expenses */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, margin: 0 }}>Lançamentos Recentes</h2>
          <button
            onClick={() => router.push("/expenses")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--primary)",
              fontSize: 13,
              fontWeight: 600,
              padding: 0,
            }}
          >
            Ver todos →
          </button>
        </div>

        {loading ? (
          <p style={{ color: "var(--text-subtle)", fontSize: 13 }}>Carregando...</p>
        ) : recent.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: 13 }}>Nenhum gasto registrado este mês.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {recent.map((e) => (
              <ExpenseCard key={e.id} expense={e} onEdit={handleEdit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardContent />
    </AppShell>
  );
}
