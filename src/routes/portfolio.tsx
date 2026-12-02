import { InvestorMetric } from "@/components/InvestorPrivacy";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/use-auth";
import { AppHeader } from "@/components/AppHeader";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { InvestorAddress, useInvestorMoney } from "@/components/InvestorPrivacy";
import { DEMO_LLC } from "@/lib/demo-investor";
import { HardHat, Home, Tag, CheckCircle2, ArrowRight, MapPin, Eye, Download } from "lucide-react";
import { OwnershipPanel, useOwnerships } from "@/components/OwnershipPanel";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CapitalProjectCard } from "@/components/CapitalProjectCard";
import { ownContributions, type Contribution } from "@/lib/capital-contributions";
import { sortProjects } from "@/lib/project-order";
import { constructionProgress, constructionStageLabel, isLotForSale } from "@/lib/construction-progress";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Mi Portafolio | GrowUp Investments" },
      { name: "description", content: "Portafolio de inversiones: propiedades en construcción, en alquiler, a la venta y vendidas." },
      { property: "og:title", content: "Mi Portafolio | GrowUp Investments" },
      { property: "og:description", content: "Portafolio de inversiones: construcción, alquiler, ventas y resultados." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortfolioPage,
});

const MONTHS = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const db = supabase as any;

type Project = {
  id: string;
  address: string;
  status: string;
  total_cost: number | null;
  construction_cost: number | null;
  lot_cost: number | null;
  expected_sale_price: number | null;
  estimated_sale_price: number | null;
  total_contract_value: number | null;
};

type Stage = {
  project_id: string;
  stage_name: string;
  stage_group: string | null;
  completed: boolean;
  lot_clearing_completed?: boolean;
  active: boolean;
  draw_number: number | null;
  draw_amount: number | null;
};

type Rental = {
  id: string;
  address: string;
  owner_name: string | null;
  ownership_pct: number;
  tenant_name: string | null;
  monthly_rent: number;
  monthly_expenses: number;
  other_monthly_expenses: number;
  lease_start: string | null;
  lease_end: string | null;
  status: string;
  purchase_price: number | null;
  estimated_sale_price: number | null;
  project_id: string | null;
  investor_id: string | null;
};

type Entry = {
  id: string;
  property_id: string;
  month: number;
  year: number;
  income_rent: number;
  income_other: number;
  expense_admin: number;
  expense_repairs: number;
  expense_other: number;
  expense_insurance?: number;
  expense_taxes?: number;
  paid_on?: string | null;
  payment_status?: string | null;
  receipt_path?: string | null;
  receipt_name?: string | null;
};

function PortfolioPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [profileName, setProfileName] = useState<string>("");
  const [portfolioTab, setPortfolioTab] = useState("resumen");
  const [contributions, setContributions] = useState<Contribution[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name").eq("id", user.id).single().then(({ data }) => {
      setProfileName(data?.full_name ?? user.email ?? "");
    });
    supabase.from("capital_contributions").select("*").eq("investor_id", user.id).then(({ data }) => {
      setContributions(ownContributions((data ?? []) as unknown as Contribution[], user.id));
    });
  }, [user]);

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <AppHeader name={profileName} />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="text-3xl font-bold text-foreground">Mi Portafolio</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Estado consolidado de tus inversiones inmobiliarias
        </p>

        <Tabs value={portfolioTab} onValueChange={setPortfolioTab} className="mt-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { value: "vendidas", label: "Vendidas", icon: CheckCircle2 },
              { value: "construccion", label: "En Construcción", icon: HardHat },
              { value: "alquiler", label: "En Alquiler", icon: Home },
              { value: "venta", label: "A la Venta", icon: Tag },
            ].map((item) => {
              const Icon = item.icon;
              const selected = portfolioTab === item.value;
              return (
                <Button
                  key={item.value}
                  type="button"
                  variant={selected ? "default" : "outline"}
                  className="h-28 flex-col gap-3 text-base"
                  onClick={() => setPortfolioTab(item.value)}
                >
                  <Icon className="h-7 w-7" />
                  {item.label}
                </Button>
              );
            })}
          </div>
          {portfolioTab === "resumen" && (contributions.length > 0 ? <div className="mt-6 grid sm:grid-cols-2 gap-5">{contributions.map((c) => <CapitalProjectCard key={c.id} contribution={c} />)}</div> : <PortfolioSummary />)}
          <TabsContent value="construccion" className="mt-6"><ConstructionTab /></TabsContent>
          <TabsContent value="alquiler" className="mt-6"><RentalTab /></TabsContent>
          <TabsContent value="venta" className="mt-6"><ForSaleTab /></TabsContent>
          <TabsContent value="vendidas" className="mt-6"><SoldTab contributions={contributions.filter((c) => ["vendida", "vendido"].includes(c.project_status.toLowerCase()))} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

/* ------------------------------ MINI RESUMEN ------------------------------ */

function PortfolioSummary() {
  const { formatUSD, formatUSDCents, demo } = useInvestorMoney();
  const { role, user } = useAuth();
  const { myLlc } = useOwnerships();
  const isAdmin = role === "admin";
  const [s, setS] = useState<null | {
    sold: number; soldCount: number; invested: number; pending: number; buildCount: number;
    rentNet: number; rentCount: number;
  }>(null);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: projects }, { data: invs }, { data: rentals }, { data: manualSold }] = await Promise.all([
        db.from("projects").select("id,address,status,estimated_sale_price,expected_sale_price"),
        db.from("investments").select("project_id,owner_llc,percentage,total_deposited,total_pending"),
        db.from("rental_properties").select("id,investor_id,project_id,monthly_rent,monthly_expenses,other_monthly_expenses,ownership_pct,property_tax_annual,insurance_annual,management_annual"),
        db.from("portfolio_sold").select("investor_id,project_id,sale_price"),
      ]);
      const pMap = new Map<string, any>((projects ?? []).map((p: any) => [p.id, p]));
      const constructionStatuses = new Set(["En construcción", "Inicio de obra", "Inspecciones finales", "Obra terminada", "Obra finalizada"]);
      const mine = (invs ?? []).filter(
        (i: any) => isAdmin || (myLlc && String(i.owner_llc).trim().toUpperCase() === myLlc.trim().toUpperCase()),
      );
      let sold = 0, soldCount = 0, invested = 0, pending = 0, buildCount = 0;
      const myProjectIds = new Set<string>();
      mine.forEach((i: any) => {
        const p = pMap.get(i.project_id);
        if (!p) return;
        myProjectIds.add(p.id);
        const st = String(p.status || "");
        if (st === "Vendido" || st === "Vendida") {
          const price = p.id === "db8709d1-f221-469b-9e93-d345f949cd63"
            ? 57000
            : Number(p.estimated_sale_price ?? p.expected_sale_price ?? 0) * Number(i.percentage || 0) / 100;
          sold += price; soldCount++;
        } else if (constructionStatuses.has(st)) {
          invested += Number(i.total_deposited || 0);
          pending += Number(i.total_pending || 0);
          buildCount++;
        }
      });
      // Ventas cargadas manualmente en "Vendidas" (sin duplicar proyectos ya contados)
      const countedSold = new Set<string>();
      mine.forEach((i: any) => {
        const p = pMap.get(i.project_id);
        if (p && (String(p.status || "") === "Vendido" || String(p.status || "") === "Vendida")) countedSold.add(p.id);
      });
      (manualSold ?? []).forEach((r: any) => {
        const ok = isAdmin || (r.investor_id ? r.investor_id === user.id : r.project_id && myProjectIds.has(r.project_id));
        if (!ok) return;
        if (r.project_id && countedSold.has(r.project_id)) return;
        sold += Number(r.sale_price || 0);
        soldCount++;
      });
      let rentNet = 0, rentCount = 0;
      (rentals ?? []).forEach((r: any) => {
        const ok = isAdmin || (r.investor_id ? r.investor_id === user.id : r.project_id && myProjectIds.has(r.project_id));
        if (!ok) return;
        const pct = Number(r.ownership_pct || 0) / 100;
        if (r.id === KIMBERLY_11224 || r.id === KIMBERLY_11226) {
          const a = (rentals ?? []).find((unit: any) => unit.id === KIMBERLY_11224);
          const b = (rentals ?? []).find((unit: any) => unit.id === KIMBERLY_11226);
          if (a && b) {
            if (r.id === KIMBERLY_11224) {
              rentNet += ((Number(a.monthly_rent) + Number(b.monthly_rent)) * 12 -
                Number(a.property_tax_annual || 0) - Number(a.insurance_annual || 0) -
                Number(a.management_annual || 0)) * pct;
            }
            rentCount++;
            return;
          }
        }
        rentNet += (Number(r.monthly_rent || 0) - Number(r.monthly_expenses || 0) - Number(r.other_monthly_expenses || 0)) * 12 * pct;
        rentCount++;
      });
      setS({ sold, soldCount, invested, pending, buildCount, rentNet, rentCount });
    })();
  }, [user, myLlc, isAdmin]);

  if (!s) return null;
  const items = [
    { label: "Ingresos por ventas", value: s.sold, note: `${s.soldCount} vendida(s) · ingreso único`, tone: "text-emerald-700" },
    { label: "Invertido en construcción", value: s.invested, note: `${s.buildCount} proyecto(s) en obra`, tone: "text-foreground" },
    { label: "Falta de depositar", value: s.pending, note: "Pendiente en construcción", tone: "text-destructive" },
    { label: "Alquiler anual neto", value: s.rentNet, note: `${s.rentCount} unidad(es) · después de gastos`, tone: "text-emerald-700" },
  ];
  return (
    <div className="card-soft p-5 mt-6">
      <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Resumen general</h3>
      <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3">
        {items.map((it) => (
          <div key={it.label} className="rounded-xl border border-border bg-card px-3 py-3">
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground leading-tight">{it.label}</p>
            <p className={`text-lg font-bold mt-1 ${it.tone}`}>{formatUSD(it.value)}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{it.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* --------------------------- TAB 1: CONSTRUCCIÓN --------------------------- */

function Box({ label, value, tone, sub }: { label: string; value: string; tone?: "muted"; sub?: string }) {
  return (
    <div className={`rounded-xl border border-border px-3 py-2.5 ${tone === "muted" ? "bg-muted/40" : "bg-card"}`}>
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground leading-tight">{label}</p>
      <p className="text-sm font-bold text-foreground mt-1"><InvestorMetric label={label} value={value} /></p>
      {sub && <p className="text-[10px] text-muted-foreground mt-1 leading-tight">{sub}</p>}
    </div>
  );
}


function ConstructionTab() {
  const { formatUSD, formatUSDCents, demo } = useInvestorMoney();
  const { rows: ownerships, myLlc } = useOwnerships();
  const { role, user } = useAuth();
  const [rows, setRows] = useState<
    (Project & { progress: number; stage: string; deposited: number; pending: number })[]
  >([]);


  useEffect(() => {
    (async () => {
      const { data: projects } = await db
        .from("projects")
        .select("id,address,status,total_cost,construction_cost,lot_cost,expected_sale_price,estimated_sale_price,total_contract_value")
        .in("status", ["En construcción", "Inicio de obra", "Inspecciones finales", "Obra terminada", "Obra finalizada"]);
      const list: Project[] = (projects ?? []).filter((p: Project) => p.address !== "Nueva propiedad");
      if (list.length === 0) return setRows([]);
      const { data: stagesData } = await db
        .from("project_stages")
        .select("project_id,stage_name,stage_group,completed,active,draw_number,draw_amount,lot_clearing_completed")
        .in("project_id", list.map((p) => p.id));
      const stages: Stage[] = stagesData ?? [];
      const { data: drawsData } = await db
        .from("project_draws")
        .select("project_id,amount,paid")
        .in("project_id", list.map((p) => p.id));
      const allDraws: any[] = drawsData ?? [];
      // Mismos datos que "Mis proyectos": depósitos y pendientes desde investments
      const { data: invData } = await db
        .from("investments")
        .select("project_id,owner_llc,total_deposited,total_pending")
        .in("project_id", list.map((p) => p.id));
      const allInvs: any[] = invData ?? [];

      const enriched = list.map((p) => {
        const ps = stages.filter((s) => s.project_id === p.id);
        const progress = constructionProgress(ps, p.id);
        const stage = constructionStageLabel(ps);

        let deposited = 0;
        let pending = 0;
        const pInvs = allInvs.filter((i) => i.project_id === p.id);
        if (pInvs.length > 0) {
          pInvs.forEach((i) => {
            deposited += Number(i.total_deposited || 0);
            pending += Number(i.total_pending || 0);
          });
        } else {
          const draws = new Map<number, { amount: number; completed: boolean }>();
          ps.forEach((s) => {
            if (s.draw_number == null) return;
            const cur = draws.get(s.draw_number) ?? { amount: 0, completed: true };
            cur.amount = Math.max(cur.amount, Number(s.draw_amount || 0));
            cur.completed = cur.completed && s.completed;
            draws.set(s.draw_number, cur);
          });
          const pd = allDraws.filter((d) => d.project_id === p.id);
          if (pd.length > 0) {
            pd.forEach((d) => {
              if (d.paid) deposited += Number(d.amount || 0);
              else pending += Number(d.amount || 0);
            });
          } else {
            draws.forEach((d) => {
              if (d.completed) deposited += d.amount;
              else pending += d.amount;
            });
          }
        }
        return { ...p, progress, stage, deposited, pending };
      });
      setRows(sortProjects(enriched));
    })();
  }, []);

  const isAdmin = role === "admin";
  const visibleRows = useMemo(() => {
    if (isAdmin || !myLlc) return rows;
    // Todos los proyectos "En construcción" visibles para el inversor,
    // salvo que su LLC ya los tenga en otra etapa (venta / alquiler).
    const otherStage = new Set(
      ownerships
        .filter(
          (o) =>
            o.llc_name.toUpperCase() === myLlc.toUpperCase() &&
            o.stage !== "construccion" &&
            !o.to_date,
        )
        .map((o) => o.project_id),
    );
    return rows.filter((r) => !otherStage.has(r.id));
  }, [rows, ownerships, myLlc, isAdmin]);

  if (visibleRows.length === 0) {
    return <p className="text-muted-foreground text-center py-12">No hay propiedades en construcción.</p>;
  }

  return (
    <div className="space-y-5">
      {visibleRows.map((r) => {
        const contract = contractValue(r);
        const sale = salePrice(r);
        const gain = sale - contract;
        return (
          <div key={r.id} className="card-soft p-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div>
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <MapPin className="h-3 w-3" /> Florida, USA
                </p>
              </div>
              <Button asChild size="sm" variant="outline">
                <Link to="/dashboard/$projectId" params={{ projectId: r.id }}>
                  Ver proyecto <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>

            {!isLotForSale(r) && <div className="mt-4">
              <div className="flex justify-between text-xs text-muted-foreground mb-1">
                <span>Avance de obra</span>
                <span className="font-semibold text-foreground">{r.progress}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary transition-all" style={{ width: `${r.progress}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Etapa actual: <span className="text-foreground font-medium">{r.stage}</span>
              </p>
            </div>}

            <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Box label="Total depositado a la fecha" value={formatUSD(r.deposited)} />
              <Box label="Pendiente de depositar" value={formatUSD(r.pending)} />
              <Box label="Total construcción" value={formatUSD(contract)} />
              <Box label="Precio estimado de venta" value={formatUSD(sale)} tone="muted" />
            </div>

            <OwnershipPanel
              ownerships={ownerships.filter((o) => o.project_id === r.id)}
              myLlc={myLlc}
              stage="construccion"
              amounts={[
                { label: "Total depositado", value: r.deposited },
                { label: "Pendiente", value: r.pending },
                { label: "Total construcción", value: contract },
                { label: "Ganancia estimada", value: gain },
              ]}
            />
          </div>
        );
      })}

    </div>
  );
}

function contractValue(p: Project) {
  return Number(
    p.total_contract_value ?? p.total_cost ?? (Number(p.construction_cost || 0) + Number(p.lot_cost || 0)),
  );
}
function salePrice(p: Project) {
  return Number(p.estimated_sale_price ?? p.expected_sale_price ?? 0);
}

/* ----------------------------- TAB 2: ALQUILER ----------------------------- */

const STATUS_META: Record<string, { label: string; dot: string; cls: string }> = {
  al_dia: { label: "Al día", dot: "🟢", cls: "bg-primary/10 text-primary" },
  alquiler_pagado: { label: "Alquiler pagado", dot: "●", cls: "bg-emerald-100 text-emerald-800" },
  proximo_a_pagar: { label: "Próximo a pagar", dot: "●", cls: "bg-amber-100 text-amber-800" },
  pendiente_pago: { label: "Pendiente de pago", dot: "●", cls: "bg-red-100 text-red-800" },
  venciendo: { label: "Próximo a pagar", dot: "●", cls: "bg-amber-100 text-amber-800" },
  vacante: { label: "Pendiente de pago", dot: "●", cls: "bg-red-100 text-red-800" },
};

async function viewReceipt(path: string) {
  const { data, error } = await supabase.storage.from("project-documents").createSignedUrl(path, 60 * 10);
  if (!error && data?.signedUrl) window.open(data.signedUrl, "_blank", "noopener,noreferrer");
}

async function downloadReceipt(path: string, name: string) {
  const { data, error } = await supabase.storage.from("project-documents").download(path);
  if (error || !data) return;
  const url = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium text-foreground text-right"><InvestorMetric label={label} value={value} /></dd>
    </div>
  );
}

function entryNoi(e: Entry) {
  return (
    Number(e.income_rent || 0) + Number(e.income_other || 0) -
    Number(e.expense_admin || 0) - Number(e.expense_repairs || 0) - Number(e.expense_other || 0) -
    Number(e.expense_insurance || 0) - Number(e.expense_taxes || 0)
  );
}

function ownerIncome(noi: number, pct: number) {
  return (noi * pct) / 100;
}

function formatUSDCents(value: number) {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const KIMBERLY_11224 = "301c6300-f716-4550-a3cf-dcf9e4028817";
const KIMBERLY_11226 = "635f7904-d067-47f6-881b-4612a68e1df9";

function RentalFinancials({ rental, monthlyRent, monthlyAdministration, otherMonthlyExpenses, ownershipPct, combined = false }: {
  rental: Rental;
  monthlyRent: number;
  monthlyAdministration: number;
  otherMonthlyExpenses: number;
  ownershipPct: number;
  combined?: boolean;
}) {
  const { formatUSD, formatUSDCents } = useInvestorMoney();
  const hasAnnualFinancials = (rental as any).annual_rent != null;
  const ownerMonthlyNet = (monthlyRent - monthlyAdministration - otherMonthlyExpenses) * ownershipPct / 100;
  const annualAdministration = monthlyAdministration * 12;
  const costs = Number((rental as any).property_tax_annual || 0) +
    Number((rental as any).insurance_annual || 0) +
    annualAdministration;
  const annualRent = hasAnnualFinancials ? Number((rental as any).annual_rent) : null;
  const annualNoi = annualRent == null ? null : annualRent - costs;
  const annualValue = (value: unknown) => value == null ? "—" : formatUSD(Number(value));
  const simple = true;
  return (
    <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4 sm:p-5">
      <dl className="space-y-2 text-sm">
        <InfoRow label="Precio de venta" value={rental.estimated_sale_price ? formatUSD(rental.estimated_sale_price) : "—"} />
        <InfoRow label="Alquiler mensual bruto" value={formatUSD(monthlyRent)} />
        {!simple && <InfoRow label="Administración mensual" value={formatUSDCents(monthlyAdministration)} />}
        {!simple && <InfoRow label="Otros gastos" value={formatUSDCents(otherMonthlyExpenses)} />}
        {!simple && <InfoRow label={`Alquiler mensual neto estimado del propietario (${ownershipPct}%)`} value={formatUSDCents(ownerMonthlyNet)} />}
        <InfoRow label="Alquiler anual bruto" value={annualRent == null ? "—" : formatUSD(annualRent)} />
      </dl>
      <p className="mt-5 border-t border-border pt-4 text-xs font-semibold uppercase text-muted-foreground">Costos anuales</p>
      <dl className="mt-2 space-y-2 text-sm">
        <InfoRow label="Impuesto a la propiedad anual" value={annualValue((rental as any).property_tax_annual)} />
        <InfoRow label="Seguro anual" value={annualValue((rental as any).insurance_annual)} />
        <InfoRow label="Administración anual" value={formatUSDCents(annualAdministration)} />
        <InfoRow label="Total gastos anuales" value={formatUSDCents(costs)} />
        <InfoRow label="NOI anual estimado (alquiler anual bruto - total gastos anuales)" value={annualNoi == null ? "—" : formatUSDCents(annualNoi)} />
        <InfoRow label="NOI mensual estimado" value={annualNoi == null ? "—" : formatUSDCents(annualNoi / 12)} />
      </dl>
      {(rental as any).cap_rate ? (
        <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-border pt-4 text-primary">
          <span className="text-base font-bold">Cap rate</span>
          <span className="text-2xl font-bold"><InvestorMetric label="Cap rate" value={`${Number((rental as any).cap_rate).toFixed(2)}%`} /></span>
        </div>
      ) : null}
      {!combined && (rental as any).notes && <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">{(rental as any).notes}</p>}
    </div>
  );
}

function RentalTab() {
  const { formatUSD, formatUSDCents, demo } = useInvestorMoney();
  const { rows: ownerships, myLlc } = useOwnerships();
  const { user, role } = useAuth();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [props, setProps] = useState<Rental[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [rentedProjects, setRentedProjects] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data: p } = await db.from("rental_properties").select("*").order("sort_order");
      setProps(p ?? []);
      const { data: rp } = await db
        .from("projects")
        .select("id,address,status,expected_rent_price,estimated_sale_price,expected_sale_price")
        .in("status", ["Alquilada", "En venta con opción de alquiler"]);
      setRentedProjects((rp ?? []).filter((x: any) => x.address !== "Nueva propiedad"));
      const { data: e } = await db.from("rental_monthly_entries").select("*");
      const list = e ?? [];
      setEntries(list);
      // Posicionar el período en el último mes con datos cargados
      const withData = list.filter((x: Entry) => entryNoi(x) !== 0 || Number(x.income_rent || 0) !== 0);
      if (withData.length) {
        const last = withData.reduce((a: Entry, b: Entry) =>
          b.year * 12 + b.month > a.year * 12 + a.month ? b : a,
        );
        setYear(last.year);
        setMonth(last.month);
      }
    })();
  }, []);

  const isAdmin = role === "admin";

  const myRentalProjectIds = useMemo(() => {
    const ids = new Set<string>();
    ownerships.forEach((o) => {
      if (o.stage === "alquiler" && !o.to_date && o.project_id) {
        ids.add(o.project_id);
      }
    });
    return ids;
  }, [ownerships]);

  const visibleProps = useMemo(() => {
    if (isAdmin) return props;
    return props.filter((p) => {
      // Ficha asignada a un inversor concreto: solo la ve ese inversor
      if (p.investor_id) return !!user && p.investor_id === user.id;
      if (p.project_id && myRentalProjectIds.has(p.project_id)) return true;
      return false;
    });
  }, [props, ownerships, myRentalProjectIds, isAdmin, user]);

  // Propiedades alquiladas visibles en "Mis Proyectos" que todavía no tienen
  // una ficha de alquiler cargada: se muestran como acceso directo.
  const extraRented = useMemo(() => {
    const covered = new Set(visibleProps.map((p) => p.project_id).filter(Boolean));
    return rentedProjects.filter((p) => !covered.has(p.id));
  }, [rentedProjects, visibleProps]);


  const years = useMemo(() => {
    const set = new Set<number>([now.getFullYear(), now.getFullYear() - 1, now.getFullYear() + 1]);
    entries.forEach((e) => set.add(e.year));
    return Array.from(set).sort();
  }, [entries]);

  const active = visibleProps.filter((p) => p.status !== "vacante");
  const kimberlyA = visibleProps.find((p) => p.id === KIMBERLY_11224);
  const kimberlyB = visibleProps.find((p) => p.id === KIMBERLY_11226);
  const kimberlyPair = kimberlyA && kimberlyB ? { a: kimberlyA, b: kimberlyB } : null;

  const visibleEntries = useMemo(
    () => entries.filter((e) => visibleProps.some((p) => p.id === e.property_id)),
    [entries, visibleProps],
  );

  const propProjectId = useMemo(() => {
    const map: Record<string, string | null> = {};
    visibleProps.forEach((p) => {
      map[p.id] = p.project_id ?? null;
    });
    return map;
  }, [visibleProps]);

  const rentalPct = (projectId: string | null) => {
    if (!projectId || !myLlc) return 100;
    const o = ownerships.find(
      (o) =>
        o.project_id === projectId &&
        o.stage === "alquiler" &&
        !o.to_date &&
        o.llc_name.toUpperCase() === myLlc.toUpperCase(),
    );
    return o ? Number(o.percentage) : 100;
  };

  const ownerIncomeForEntry = (e: Entry) => {
    const noi = entryNoi(e);
    const pct = rentalPct(propProjectId[e.property_id]);
    return ownerIncome(noi, pct);
  };

  const periodEntries = visibleEntries.filter((e) => e.month === month && e.year === year);
  const periodOwnerIncome = periodEntries.reduce((s, e) => s + ownerIncomeForEntry(e), 0);
  const ytdOwnerIncome = visibleEntries
    .filter((e) => e.year === year && e.month <= month)
    .reduce((s, e) => s + ownerIncomeForEntry(e), 0);

  // El % del consolidado sigue la participación real del propietario
  const consolidatedPcts = Array.from(
    new Set(visibleProps.map((p) => rentalPct(p.project_id ?? null))),
  );
  const consolidatedPctLabel = consolidatedPcts.length === 1 ? ` ${consolidatedPcts[0]}%` : "";


  const chartData = MONTHS.map((m, i) => ({
    mes: m.slice(0, 3),
    total: visibleEntries.filter((e) => e.year === year && e.month === i + 1).reduce((s, e) => s + ownerIncomeForEntry(e), 0),
  }));

  return (
    <div className="space-y-6">
      <div className="max-w-xs">
        <Box label="Propiedades activas" value={String(active.length + extraRented.length)} />
      </div>

      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-sm text-muted-foreground">Período:</span>
        <Select value={String(month)} onValueChange={(v) => setMonth(Number(v))}>
          <SelectTrigger className="w-[150px] bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            {MONTHS.map((m, i) => <SelectItem key={m} value={String(i + 1)}>{m}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={String(year)} onValueChange={(v) => setYear(Number(v))}>
          <SelectTrigger className="w-[110px] bg-card"><SelectValue /></SelectTrigger>
          <SelectContent>
            {years.map((y) => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {visibleProps.length === 0 && extraRented.length === 0 && (
        <p className="text-muted-foreground text-center py-12">No hay propiedades en alquiler.</p>
      )}

      {extraRented.length > 0 && (
        <div className="grid sm:grid-cols-2 gap-5">
          {extraRented.map((p) => (
            <div key={p.id} className="card-soft p-6">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{p.address}</InvestorAddress></h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap">
                  🏠 {p.status}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Box label="Alquiler estimado mensual" value={p.expected_rent_price ? formatUSD(p.expected_rent_price) : "—"} />
                <Box
                  label="Precio estimado de venta"
                  value={p.estimated_sale_price || p.expected_sale_price ? formatUSD(p.estimated_sale_price ?? p.expected_sale_price) : "—"}
                  tone="muted"
                />
              </div>
              <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                <Link to="/dashboard/$projectId" params={{ projectId: p.id }}>
                  Ver proyecto <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}


      {kimberlyPair && (
        <div className="card-soft p-6">
          <h3 className="text-lg font-semibold text-foreground">11224 &amp; 11226 Kimberly Ave, Englewood, FL</h3>
          <p className="mt-1 text-sm text-muted-foreground">Ambas unidades · GROWUP INVESTMENTS LLC</p>
          <div className="mt-4 rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Contrato de alquiler</p>
            <dl className="mt-2 space-y-1.5 text-sm">
              {kimberlyPair.a.lease_end && <InfoRow label="Vencimiento según planilla" value={fmtDate(kimberlyPair.a.lease_end)} />}
            </dl>
          </div>
          <RentalFinancials
            rental={kimberlyPair.a}
            monthlyRent={Number(kimberlyPair.a.monthly_rent) + Number(kimberlyPair.b.monthly_rent)}
            monthlyAdministration={Number(kimberlyPair.a.monthly_expenses) + Number(kimberlyPair.b.monthly_expenses)}
            otherMonthlyExpenses={Number(kimberlyPair.a.other_monthly_expenses || 0) + Number(kimberlyPair.b.other_monthly_expenses || 0)}
            ownershipPct={rentalPct(kimberlyPair.a.project_id)}
            combined
          />
        </div>
      )}

      {visibleProps.map((p) => {
        const mine = ownerships
          .filter((o) => o.project_id === p.project_id && o.stage === "alquiler" && !o.to_date)
          .find((o) => myLlc && o.llc_name.toUpperCase() === myLlc.toUpperCase());
        const pct = mine ? Number(mine.percentage) : 100;
        const stored = periodEntries.find((x) => x.property_id === p.id);
        // Sin carga para el período: se completa con los datos de la ficha de Admin
        const e: any = stored ?? {
          income_rent: Number(p.monthly_rent || 0), income_other: 0,
          expense_admin: Number(p.monthly_expenses || 0), expense_other: Number(p.other_monthly_expenses || 0),
          expense_repairs: 0, expense_insurance: 0, expense_taxes: 0,
        };
        const meta = STATUS_META[e?.payment_status ?? ""] ?? STATUS_META[p.status] ?? STATUS_META.proximo_a_pagar;
        const income = e ? Number(e.income_rent || 0) + Number(e.income_other || 0) : 0;
        const expenses = e
          ? Number(e.expense_admin || 0) + Number(e.expense_repairs || 0) + Number(e.expense_other || 0) +
            Number(e.expense_insurance || 0) + Number(e.expense_taxes || 0)
          : 0;

        return (
          <div key={p.id} className="card-soft p-6">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{p.address}</InvestorAddress></h3>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${meta.cls}`}>
                {meta.dot} {meta.label}
              </span>
            </div>

            <div className="mt-4 rounded-xl border border-border bg-muted/30 overflow-hidden">
              <div className="p-4">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Contrato de alquiler
                </p>
                <dl className="mt-2 space-y-1.5 text-sm">
                  <InfoRow label="Inquilino" value={p.tenant_name || "Sin inquilino"} />
                  {p.lease_start && <InfoRow label="Inicio" value={fmtDate(p.lease_start)} />}
                  {p.lease_end && <InfoRow label="Vencimiento" value={fmtDate(p.lease_end)} />}
                  {mine && <InfoRow label="Tu participación" value={`${mine.llc_name} (${pct}%)`} />}
                  {(p.address.toLowerCase().startsWith("2725 embers") && myLlc?.toUpperCase() === "BLUE COAST REALTY LLC") || myLlc === DEMO_LLC && (
                    <InfoRow label="Fin contrato alquiler" value="28/02/2027" />
                  )}
                </dl>
              </div>
            </div>

            {(!kimberlyPair || (p.id !== KIMBERLY_11224 && p.id !== KIMBERLY_11226)) && (
              <RentalFinancials
                rental={p}
                monthlyRent={Number(p.monthly_rent)}
                monthlyAdministration={Number(p.monthly_expenses || 0)}
                otherMonthlyExpenses={Number(p.other_monthly_expenses || 0)}
                ownershipPct={pct}
              />
            )}




            <div className="mt-5 rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Período: {MONTHS[month - 1]} {year}
              </p>
              <div className="mt-3 grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wide">Ingresos</p>
                  <Row label="Ingreso alquiler mensual" value={e ? Number(e.income_rent || 0) : 0} />
                  <Row label="Otros ingresos" value={e ? Number(e.income_other || 0) : 0} />
                  <Row label="Total ingresos" value={income} strong />
                </div>
                <div>
                  <p className="text-xs font-semibold text-foreground uppercase tracking-wide">Egresos</p>
                  <Row label="Administración" value={e ? Number(e.expense_admin || 0) : 0} />
                  <Row label="Seguro (Insurance)" value={e ? Number(e.expense_insurance || 0) : 0} />
                  <Row label="Impuestos / Taxes" value={e ? Number(e.expense_taxes || 0) : 0} />
                  <Row label="Reparaciones" value={e ? Number(e.expense_repairs || 0) : 0} />
                  <Row label="Otros" value={e ? Number(e.expense_other || 0) : 0} />
                  <Row label="Total egresos" value={expenses} strong />
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-border space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-foreground">Resultado neto total del período</span>
                  <span className="text-lg font-bold text-primary">{formatUSD(income - expenses)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-foreground">Total ingreso propietario {pct}%</span>
                  <span className="text-lg font-bold text-primary">{formatUSDCents(ownerIncome(income - expenses, pct))}</span>
                </div>
                {e?.paid_on && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-foreground">Fecha de pago</span>
                    <span className="text-sm font-semibold text-primary">{fmtDate(e.paid_on)}</span>
                  </div>
                )}
                {e?.receipt_path && (
                  <div className="flex items-center justify-between gap-3 border-t border-border pt-2">
                    <span className="text-sm font-semibold text-foreground">Comprobante</span>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => viewReceipt(e.receipt_path ?? "")}>
                        <Eye className="h-4 w-4" /> Ver comprobante
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => downloadReceipt(e.receipt_path ?? "", e.receipt_name ?? "comprobante")}>
                        <Download className="h-4 w-4" /> Descargar
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      <div className="card-soft p-6 bg-secondary/30 border-secondary">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Consolidado</h3>
        <div className="mt-4 grid sm:grid-cols-2 gap-3">
          <Box label={`Total ingreso propietario${consolidatedPctLabel} ${MONTHS[month - 1]} ${year}`} value={formatUSDCents(periodOwnerIncome)} />
          <Box label={`Total ingreso propietario${consolidatedPctLabel} acumulado ${year}`} value={formatUSDCents(ytdOwnerIncome)} />

        </div>
      </div>

      <div className="card-soft p-6">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Resultado neto mensual {year}
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => demo ? "$XXXX" : `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(v: any) => formatUSD(Number(v))} />
              <Bar dataKey="total" fill="#1B4332" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: number; strong?: boolean }) {
  const { formatUSD } = useInvestorMoney();
  return (
    <div className={`flex justify-between mt-1 ${strong ? "font-semibold text-foreground border-t border-border pt-1 mt-2" : "text-muted-foreground"}`}>
      <span>{label}</span>
      <span>{formatUSD(value)}</span>
    </div>
  );
}

function fmtDate(d: string) {
  const [y, m, day] = d.split("-");
  return `${day}/${m}/${y}`;
}

/* ----------------------------- TAB 3: A LA VENTA ---------------------------- */

function ForSaleTab() {
  const { formatUSD, formatUSDCents, demo } = useInvestorMoney();
  const { user, role } = useAuth();
  const { rows: ownerships, myLlc } = useOwnerships();
  const [rows, setRows] = useState<any[]>([]);
  const [saleProjects, setSaleProjects] = useState<any[]>([]);
  const [projectStatuses, setProjectStatuses] = useState<Record<string, string>>({});
  useEffect(() => {
    db.from("portfolio_for_sale").select("*").order("created_at").then(({ data }: any) => setRows(data ?? []));
    db.from("projects")
      .select("id,address,status,total_cost,construction_cost,lot_cost,estimated_sale_price,expected_sale_price")
      .in("status", ["A la venta", "En venta con opción de alquiler"])
      .then(({ data }: any) =>
        setSaleProjects((data ?? []).filter((p: any) => p.address !== "Nueva propiedad")),
      );
    db.from("projects").select("id,status").then(({ data }: any) => {
      const next: Record<string, string> = {};
      (data ?? []).forEach((p: any) => { next[p.id] = p.status; });
      setProjectStatuses(next);
    });
  }, []);
  const isAdmin = role === "admin";
  const visibleRows = useMemo(() => {
    const current = rows.filter(
      (r) => !r.project_id || ["A la venta", "En venta con opción de alquiler"].includes(projectStatuses[r.project_id]),
    );
    if (isAdmin) return current;
    return current.filter((r) => r.investor_id === user?.id);
  }, [rows, user, isAdmin, projectStatuses]);

  // Propiedades "A la venta" de Mis Proyectos que no tienen ficha cargada
  const extraSale = useMemo(() => {
    const covered = new Set(visibleRows.map((r) => r.project_id).filter(Boolean));
    const sold = new Set(
      ownerships
        .filter(
          (o) =>
            myLlc &&
            o.llc_name.toUpperCase() === myLlc.toUpperCase() &&
            o.stage === "venta" &&
            !o.to_date,
        )
        .map((o) => o.project_id),
    );
    return saleProjects.filter((p) => !covered.has(p.id) && !sold.has(p.id));
  }, [saleProjects, visibleRows, ownerships, myLlc]);

  if (visibleRows.length === 0 && extraSale.length === 0)
    return <p className="text-muted-foreground text-center py-12">No hay propiedades a la venta.</p>;
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      {extraSale.map((p) => {
        const base = Number(p.total_cost ?? Number(p.construction_cost || 0) + Number(p.lot_cost || 0));
        const price = Number(p.estimated_sale_price ?? p.expected_sale_price ?? 0);
        const roi = base ? ((price - base) / base) * 100 : 0;
        return (
          <div key={p.id} className="card-soft p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{p.address}</InvestorAddress></h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 whitespace-nowrap">
                🟠 En venta
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Box label="Precio de venta" value={price ? formatUSD(price) : "—"} />
              <Box label="Costo base" value={base ? formatUSD(base) : "—"} tone="muted" />
            </div>
            {base > 0 && price > 0 && (
              <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide opacity-80">ROI estimado</span>
                <span className="text-xl font-bold"><InvestorMetric label="ROI" value={`${roi.toFixed(2)}%`} /></span>
              </div>
            )}
            <Button asChild size="sm" variant="outline" className="mt-4 w-full">
              <Link to="/dashboard/$projectId" params={{ projectId: p.id }}>
                Ver proyecto <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        );
      })}
      {visibleRows.map((r) => {
        const base = Number(r.cost_base || 0);
        const roi = base ? ((Number(r.listing_price || 0) - base) / base) * 100 : 0;
        const is2812 = (r.address ?? "").toLowerCase().includes("2812");
        const is35SW = (r.address ?? "").toLowerCase().includes("35 sw 19th");
        if (is35SW) {
          return (
            <div key={r.id} className="card-soft p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 whitespace-nowrap">
                  🟠 En venta
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Lote (sin construcción)</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Box label="Precio de venta" value={formatUSD(60000)} />
                <Box label="Costo lote" value={formatUSD(50000)} tone="muted" />
              </div>
              <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 space-y-2 text-sm">
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Purchase price</span><span className="font-semibold">{formatUSD(60000)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Closing costs (2%)</span><span className="font-semibold">({formatUSD(1200)})</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Net sales proceeds</span><span className="font-semibold">{formatUSD(58800)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Land cost</span><span className="font-semibold">{formatUSD(50000)}</span></div>
                <div className="flex justify-between pt-1 text-base"><span className="font-semibold">ROI estimado</span><span className="font-bold"><InvestorMetric label="ROI" value="17.60%" /></span></div>
              </div>
              {r.project_id && (
                <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                  <Link to="/dashboard/$projectId" params={{ projectId: r.project_id }}>
                    Ver proyecto <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          );
        }
        if (is2812) {
          return (
            <div key={r.id} className="card-soft p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 whitespace-nowrap">
                  🟠 En venta
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Box label="Precio de venta" value={formatUSD(415000)} />
                <Box label="Total invertido" value={formatUSD(351000)} tone="muted" />
              </div>
              <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 space-y-2 text-sm">
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Purchase price</span><span className="font-semibold">{formatUSD(415000)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Closing costs (8%)</span><span className="font-semibold">({formatUSD(33200)})</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Net sales proceeds</span><span className="font-semibold">{formatUSD(381800)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Land cost</span><span className="font-semibold">{formatUSD(55000)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Construction cost</span><span className="font-semibold">{formatUSD(296000)}</span></div>
                <div className="flex justify-between pt-1 text-base"><span className="font-semibold">ROI estimado</span><span className="font-bold"><InvestorMetric label="ROI" value="8.77%" /></span></div>
              </div>
              {r.project_id && (
                <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                  <Link to="/dashboard/$projectId" params={{ projectId: r.project_id }}>
                    Ver proyecto <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          );
        }
        return (
          <div key={r.id} className="card-soft p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-orange-100 text-orange-800 whitespace-nowrap">
                🟠 En venta
              </span>
            </div>
            {r.notes && <p className="text-xs text-muted-foreground mt-1">{r.notes}</p>}
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Box label="Precio de venta" value={formatUSD(r.listing_price)} />
              <Box label="Costo base" value={formatUSD(base)} tone="muted" />
            </div>
            <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 flex items-center justify-between">
              <span className="text-xs uppercase tracking-wide opacity-80">ROI estimado</span>
              <span className="text-xl font-bold"><InvestorMetric label="ROI" value={`${roi.toFixed(2)}%`} /></span>
            </div>
            {r.project_id && (
              <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                <Link to="/dashboard/$projectId" params={{ projectId: r.project_id }}>
                  Ver proyecto <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------ TAB 4: VENDIDAS ----------------------------- */

function SoldTab({ contributions }: { contributions: Contribution[] }) {
  const { formatUSD } = useInvestorMoney();
  const { user, role } = useAuth();
  const { myLlc } = useOwnerships();
  const [rows, setRows] = useState<any[]>([]);
  const [soldProjects, setSoldProjects] = useState<any[]>([]);
  useEffect(() => {
    db.from("portfolio_sold").select("*").order("sale_date", { ascending: false }).then(({ data }: any) => setRows(data ?? []));
    (async () => {
      const [{ data: projects }, { data: investments }] = await Promise.all([
        db.from("projects")
          .select("id,address,status,total_cost,construction_cost,lot_cost,estimated_sale_price,expected_sale_price,updated_at")
          .in("status", ["Vendido", "Vendida"]),
        db.from("investments").select("project_id,owner_llc,percentage,total_deposited"),
      ]);
      const investmentRows = investments ?? [];
      const automatic = (projects ?? []).flatMap((project: any) => {
        const matches = investmentRows.filter((investment: any) => investment.project_id === project.id);
        if (role !== "admin" && myLlc) {
          return matches
            .filter((investment: any) => investment.owner_llc?.trim().toUpperCase() === myLlc.trim().toUpperCase())
            .map((investment: any) => ({ ...project, investment }));
        }
        if (matches.length > 0) return matches.map((investment: any) => ({ ...project, investment }));
        return [{ ...project, investment: null }];
      });
      setSoldProjects(automatic);
    })();
  }, [role, myLlc]);
  const isAdmin = role === "admin";
  const visibleRows = useMemo(() => {
    if (isAdmin) return rows;
    return rows.filter((r) => r.investor_id === user?.id);
  }, [rows, user, isAdmin]);
  const manualProjectIds = new Set(visibleRows.map((row) => row.project_id).filter(Boolean));
  const automaticRows = soldProjects.filter((project) => !manualProjectIds.has(project.id));
  if (visibleRows.length === 0 && automaticRows.length === 0 && contributions.length === 0) return <p className="text-muted-foreground text-center py-12">Aún no hay propiedades vendidas.</p>;
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      {contributions.map((c) => <CapitalProjectCard key={c.id} contribution={c} />)}
      {automaticRows.map((project) => {
        const investment = project.investment;
        const pct = Number(investment?.percentage ?? 100);
        const is127Realstoma = project.id === "db8709d1-f221-469b-9e93-d345f949cd63";
        const sale = Number(project.estimated_sale_price ?? project.expected_sale_price ?? 0);
        const base = Number(
          project.total_cost || Number(project.construction_cost || 0) + Number(project.lot_cost || 0) || investment?.total_deposited || 0,
        );
        // Mismo ROI que muestra "Mis proyectos" para cada casa
        const is7305 = (project.address ?? "").toLowerCase().includes("7305");
        const is448RajahProj = (project.address ?? "").toLowerCase().includes("448") && (project.address ?? "").toLowerCase().includes("rajah");

        const roi = is7305 ? 8 : base ? ((sale - base) / base) * 100 : null;
        return (
          <div key={`${project.id}-${investment?.owner_llc ?? "project"}`} className="card-soft p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{project.address}</InvestorAddress></h3>
                {investment?.owner_llc && (
                  <p className="mt-1 text-xs font-medium text-muted-foreground">{investment.owner_llc} · {pct}%</p>
                )}
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap">
                ✅ Vendida
              </span>
            </div>
            <div className={`mt-4 grid gap-3 ${is127Realstoma ? "grid-cols-1" : "grid-cols-2"}`}>
              <Box label="Precio de venta" value={sale ? formatUSD(sale) : "—"} />
              {!is127Realstoma && <Box label="Costo base" value={base ? formatUSD(base) : "—"} tone="muted" />}
              {!is127Realstoma && pct < 100 && <Box label={`Tu parte (${pct}%)`} value={sale ? formatUSD((sale * pct) / 100) : "—"} />}
              {!is127Realstoma && roi != null && <Box label="ROI" value={is7305 ? "8%" : `${roi.toFixed(2)}%`} tone="muted" />}
              {is448RajahProj && (
                <Box label="Rentabilidad total" value={formatUSD(33600)} sub={`Tu ganancia ${pct}% = ${formatUSD(16800)}`} />
              )}

            </div>
            <Button asChild size="sm" variant="outline" className="mt-4 w-full">
              <Link to="/dashboard/$projectId" params={{ projectId: project.id }}>
                Ver proyecto <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        );
      })}
      {visibleRows.map((r) => {
        const base = Number(r.cost_base || 0);
        const roi = base ? ((Number(r.sale_price || 0) - base) / base) * 100 : null;
        const is127Cape = (r.address ?? "").toLowerCase().includes("127 nw 24th");

        if (is127Cape) {
          return (
            <div key={r.id} className="card-soft p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap">
                  ✅ Vendida
                </span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Lote (sin construcción) · Vendida el 2 de julio de 2026</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <Box label="Precio de venta" value={formatUSD(57145.42)} />
                <Box label="Costo lote" value={formatUSD(50000)} tone="muted" />
              </div>
              <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 space-y-2 text-sm">
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Purchase price (lote)</span><span className="font-semibold">{formatUSD(62000)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Closing costs (7,83%)</span><span className="font-semibold">({formatUSD(4854.58)})</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Net sales proceeds</span><span className="font-semibold">{formatUSD(57145.42)}</span></div>
                <div className="flex justify-between border-b border-white/20 pb-2"><span>Land cost (costo original)</span><span className="font-semibold">{formatUSD(50000)}</span></div>
                <div className="flex justify-between pt-1 text-base"><span className="font-semibold">ROI estimado</span><span className="font-bold"><InvestorMetric label="ROI" value="14.29%" /></span></div>
              </div>
              {r.project_id && (
                <Button asChild size="sm" variant="outline" className="mt-4 w-full">
                  <Link to="/dashboard/$projectId" params={{ projectId: r.project_id }}>
                    Ver proyecto <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          );
        }
        const is448Rajah = (r.address ?? "").toLowerCase().includes("448") && (r.address ?? "").toLowerCase().includes("rajah");
        return (
          <div key={r.id} className="card-soft p-6">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-lg font-semibold text-foreground"><InvestorAddress>{r.address}</InvestorAddress></h3>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary whitespace-nowrap">
                ✅ Vendida
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Box label="Precio de venta final" value={formatUSD(r.sale_price)} />
              <Box label="Fecha de venta" value={r.sale_date ? fmtDate(r.sale_date) : "—"} tone="muted" />
              {is448Rajah && (
                <Box
                  label="Rentabilidad total"
                  value={formatUSD(33600)}
                  sub={`Tu ganancia 50% = ${formatUSD(16800)}`}
                />
              )}

            </div>
            {roi != null && (
              <div className="mt-3 rounded-xl bg-primary text-primary-foreground p-4 flex items-center justify-between">
                <span className="text-xs uppercase tracking-wide opacity-80">ROI realizado</span>
                <span className="text-xl font-bold"><InvestorMetric label="ROI" value={`${roi.toFixed(2)}%`} /></span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
