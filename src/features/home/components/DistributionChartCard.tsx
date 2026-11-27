import { useState } from "react";
import { Package } from "lucide-react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { PeractCard } from "../../../shared/components/peract-card";
import { PeractTabs, PeractTabsList, PeractTabsTrigger } from "../../../shared/components/peract-tabs";
import { CAT_COLORS, DARK } from "../config/home.config";
import { formatDistributionTooltip } from "../services/home.service";
import type { DashboardSection } from "../repository/dashboard.repository";
import { EmptyChart } from "./EmptyChart";

type DistributionView = "categoria" | "tipo";

interface DistributionSlice {
  nome: string;
  receita: number;
}

interface DistributionChartCardProps {
  categoryData: Array<{ categoria: string; receita: number }>;
  failedSections: DashboardSection[];
  periodLabel: string;
  productTypeData: Array<{ tipo: string; receita: number }>;
}

const VIEWS: Record<DistributionView, { title: string; section: DashboardSection; unavailable: string; empty: string }> = {
  categoria: {
    title: "Distribuição por Categoria",
    section: "categoryData",
    unavailable: "Distribuição por categoria indisponível",
    empty: "Sem vendas por categoria no período",
  },
  tipo: {
    title: "Distribuição por Tipo de Produto",
    section: "productTypeData",
    unavailable: "Distribuição por tipo de produto indisponível",
    empty: "Sem vendas por tipo de produto no período",
  },
};

export function DistributionChartCard({ categoryData, failedSections, periodLabel, productTypeData }: DistributionChartCardProps) {
  const [view, setView] = useState<DistributionView>("categoria");
  const config = VIEWS[view];
  const slices: DistributionSlice[] = view === "categoria"
    ? categoryData.map(item => ({ nome: item.categoria, receita: item.receita }))
    : productTypeData.map(item => ({ nome: item.tipo, receita: item.receita }));

  return <PeractCard className="peract-bg-card rounded-xl border peract-border-color p-4 shadow-sm flex flex-col">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm peract-font-color-default">{config.title} — {periodLabel}</h2>
        <PeractTabs value={view} onValueChange={value => setView(value as DistributionView)}>
          <PeractTabsList aria-label="Agrupar distribuição por">
            <PeractTabsTrigger className="text-xs" value="categoria">Categoria</PeractTabsTrigger>
            <PeractTabsTrigger className="text-xs" value="tipo">Tipo de produto</PeractTabsTrigger>
          </PeractTabsList>
        </PeractTabs>
      </div>
      {slices.length === 0 ? <EmptyChart icon={<Package size={22} />} message={failedSections.includes(config.section) ? config.unavailable : config.empty} /> : <div className="flex flex-1 min-h-[360px] items-center justify-center">
        <div className="h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={slices} dataKey="receita" nameKey="nome" cx="50%" cy="45%" innerRadius="58%" outerRadius="78%" paddingAngle={3}>
                {slices.map((entry, i) => <Cell key={`${view}-${entry.nome}`} fill={CAT_COLORS[i % CAT_COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{
              background: DARK,
              border: "none",
              borderRadius: "8px",
              fontSize: "12px"
            }} itemStyle={{
              color: "#ffffff"
            }} labelStyle={{
              color: "#ffffff"
            }} separator=": " formatter={formatDistributionTooltip} />
              <Legend iconType="circle" iconSize={8} formatter={value => <span style={{
              fontSize: 13,
              color: "#6b6b68"
            }}>{value}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>}
    </PeractCard>;
}
