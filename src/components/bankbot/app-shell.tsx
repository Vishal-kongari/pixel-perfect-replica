import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  BookOpen,
  FileText,
  Fingerprint,
  LayoutDashboard,
  ListChecks,
  Menu,
  MessageSquareText,
  Scale,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  Swords,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBankbot } from "@/components/bankbot/context";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/chat", label: "BankBot chat", icon: MessageSquareText },
  { to: "/security", label: "Security center", icon: ShieldAlert },
  { to: "/pii", label: "PII protection", icon: Fingerprint },
  { to: "/red-team", label: "Red-team testing", icon: Swords },
  { to: "/fairness", label: "Fairness review", icon: Scale },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/audit", label: "Audit history", icon: ListChecks },
  { to: "/configuration", label: "Configuration", icon: Settings2 },
  { to: "/documentation", label: "Documentation", icon: BookOpen },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, setMode } = useBankbot();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="bankbot-app-shell min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[236px_minmax(0,1fr)]">
      <aside className="hidden min-h-screen border-r border-border bg-card lg:flex lg:flex-col">
        <Brand />
        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-5">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: "exact" in item && item.exact === true }}
                activeProps={{ className: "bg-primary/10 text-primary" }}
                className="group flex min-h-10 items-center gap-3 rounded-md px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&.active]:bg-primary/10 [&.active]:font-medium [&.active]:text-primary"
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-border px-4 py-4">
          <div className="flex items-center gap-2 text-xs font-medium text-success">
            <span className="size-2 rounded-full bg-success" />
            Local demo ready
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Synthetic data only</p>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <div className="lg:hidden"><Brand compact /></div>
              <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
                <Activity className="size-4 text-success" aria-hidden="true" />
                <span>Deterministic demo</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs text-muted-foreground sm:inline">Operating mode</span>
              <div className="flex rounded-md border border-border bg-muted p-0.5" role="group" aria-label="Operating mode">
                <Button
                  type="button"
                  size="sm"
                  variant={state.mode === "baseline" ? "secondary" : "ghost"}
                  aria-pressed={state.mode === "baseline"}
                  className="h-8 px-3 text-xs"
                  onClick={() => setMode("baseline")}
                >
                  Baseline
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={state.mode === "guarded" ? "default" : "ghost"}
                  aria-pressed={state.mode === "guarded"}
                  className="h-8 px-3 text-xs"
                  onClick={() => setMode("guarded")}
                >
                  Guarded
                </Button>
              </div>
            </div>
          </div>
          <div className="border-t border-border lg:hidden">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mx-3 my-2 gap-2"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <Menu className="size-4" aria-hidden="true" />
              Sections
            </Button>
            {menuOpen ? (
              <nav aria-label="Main navigation" className="grid grid-cols-2 gap-1 px-3 pb-3 sm:grid-cols-3">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      activeOptions={{ exact: "exact" in item && item.exact === true }}
                      activeProps={{ className: "bg-primary/10 text-primary" }}
                      onClick={() => setMenuOpen(false)}
                      className="flex min-h-10 items-center gap-2 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted [&.active]:bg-primary/10 [&.active]:font-medium [&.active]:text-primary"
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            ) : null}
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
        <footer className="border-t border-border px-4 py-3 text-center text-xs text-muted-foreground sm:text-left sm:px-6 lg:px-8">
          Guarded BankBot · Drona FinServ capstone · No live model or external banking service connected
        </footer>
      </div>
    </div>
  );
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className={`flex items-center gap-3 ${compact ? "" : "border-b border-border px-5 py-5"}`}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <ShieldCheck className="size-5" aria-hidden="true" />
      </span>
      <span className={compact ? "block" : "block"}>
        <span className="block text-sm font-semibold leading-5">Guarded BankBot</span>
        <span className="block text-xs text-muted-foreground">Drona FinServ</span>
      </span>
    </Link>
  );
}