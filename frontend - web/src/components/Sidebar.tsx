"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";

const NAV = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/expenses", label: "Gastos", icon: "💳" },
  { href: "/add", label: "Novo Gasto", icon: "➕" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { userName, handleSignOut } = useAuth();

  return (
    <aside
      style={{
        width: 220,
        minHeight: "100vh",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--glass-border)",
        display: "flex",
        flexDirection: "column",
        padding: "24px 14px",
        position: "sticky",
        top: 0,
        flexShrink: 0,
      }}
    >
      {/* Branding */}
      <div style={{ marginBottom: 36, paddingLeft: 6 }}>
        <p style={{ fontSize: 10, color: "var(--text-muted)", margin: 0, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1.2 }}>
          Casal
        </p>
        <h1 style={{ fontSize: 19, fontWeight: 700, margin: "3px 0 0", color: "var(--text)", letterSpacing: -0.3 }}>
          Financeiro 💜
        </h1>
      </div>

      {/* Nav links */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}>
        {NAV.map(({ href, label, icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 600,
                textDecoration: "none",
                color: active ? "var(--primary)" : "var(--text-subtle)",
                background: active ? "var(--primary-light)" : "transparent",
                transition: "all 0.15s",
              }}
            >
              <span style={{ fontSize: 15 }}>{icon}</span>
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User / sign out */}
      <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 16 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", margin: "0 0 10px", paddingLeft: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {userName}
        </p>
        <button
          onClick={handleSignOut}
          style={{
            width: "100%",
            padding: "9px 12px",
            borderRadius: 10,
            border: "1px solid var(--glass-border)",
            background: "transparent",
            color: "var(--text-subtle)",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          Sair
        </button>
      </div>
    </aside>
  );
}
