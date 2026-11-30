import { Download, FileSpreadsheet } from "lucide-react";
import { PeractButton } from "../../shared/components/peract-button";
import { PeractCard } from "../../shared/components/peract-card";
import { PeractInput } from "../../shared/components/peract-input";
import { PeractNativeSelect } from "../../shared/components/peract-select";
import { usePriceExportFacade } from "./facade/usePriceExportFacade";
import { PriceExportOrderList } from "./components/PriceExportOrderList";
import { PriceExportPreviewTable } from "./components/PriceExportPreviewTable";

export function PriceExportPage() {
  const facade = usePriceExportFacade();
  return <div className="mx-auto max-w-[1400px] p-4 lg:p-6">
    <div className="mb-5">
      <h1 className="peract-font-color-default">Exportação de preços</h1>
      <p className="mt-1 text-sm peract-font-color-muted">Monte fichas de preços fracionados para imprimir ou editar no Excel.</p>
    </div>
    {facade.error && <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{facade.error}</p>
      <PeractButton theme="secondary" size="sm" className="mt-2" action={facade.retry}>Tentar novamente</PeractButton>
    </div>}
    {facade.loading ? <p role="status" className="text-sm peract-font-color-muted">Carregando precificações...</p> : !facade.error && <>
      <div className="grid gap-4 lg:grid-cols-2">
        <PeractCard className="flex h-[26rem] flex-col p-4">
          <h2 data-tour="tour-price-export-selection" className="text-base font-medium peract-font-color-default">1. Selecione os produtos</h2>
          <p className="mb-4 mt-1 text-xs peract-font-color-muted">Somente perfumes e Body Splash com preços fracionados cadastrados aparecem aqui.</p>
          <PeractInput type="text" value={facade.search} onValueChange={facade.setSearch} placeholder="Buscar por nome">Buscar produto</PeractInput>
          <div className="mt-3 max-h-[13.5rem] min-h-0 flex-1 space-y-1 overflow-y-auto" aria-label="Produtos disponíveis">
            {facade.filtered.length === 0 ? <p className="py-4 text-sm peract-font-color-muted">{facade.items.length ? "Nenhum produto encontrado." : "Não há preços fracionados cadastrados."}</p> : facade.filtered.map(item =>
              <label key={item.key} className="flex h-10 cursor-pointer items-center gap-3 rounded-lg border peract-border-color px-3 py-2 text-sm">
                <input type="checkbox" checked={facade.selectedKeys.includes(item.key)} onChange={() => facade.toggleItem(item.key)} className="h-4 w-4 accent-[#70243f]" />
                <span className="min-w-0 flex-1 truncate" title={item.name}>{item.name}</span>
                <span className="shrink-0 text-xs peract-font-color-muted">{item.type === "perfume" ? "Perfume" : "Body Splash"}</span>
              </label>)}
          </div>
        </PeractCard>
        <PeractCard className="relative flex h-[26rem] flex-col p-4">
          <h2 data-tour="tour-price-export-order" className="text-base font-medium peract-font-color-default">2. Organize a ordem</h2>
          <p className="mb-3 mt-1 text-xs peract-font-color-muted">Arraste pela alça para definir a ordem ou selecione-a e use as setas do teclado. Em tabelas separadas, a ordem é mantida dentro de cada tipo.</p>
          {facade.selected.length === 0 ? <p className="py-4 text-sm peract-font-color-muted">Selecione produtos para organizar a ficha.</p> :
            <PriceExportOrderList items={facade.selected} reorderItem={facade.reorderItem} removeItem={facade.toggleItem} />}
        </PeractCard>
      </div>
      <PeractCard className="mt-4 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 data-tour="tour-price-export-preview" className="text-base font-medium peract-font-color-default">3. Prévia e exportação</h2>
            <label htmlFor="price-export-layout" className="mt-2 block text-xs peract-font-color-muted">Organização das tabelas</label>
            <PeractNativeSelect id="price-export-layout" value={facade.layout} onChange={event => facade.setLayout(event.target.value === "combined" ? "combined" : "separate")} className="mt-1">
              <option value="separate">Tabelas separadas por tipo</option>
              <option value="combined">Uma tabela com todos os produtos</option>
            </PeractNativeSelect>
          </div>
          <div className="flex flex-wrap gap-2">
            <PeractButton theme="secondary" disabled={!facade.selected.length || facade.exporting} action={() => void facade.exportFile("excel")} icon={<FileSpreadsheet size={16} />}>Exportar Excel</PeractButton>
            <PeractButton disabled={!facade.selected.length || facade.exporting} action={() => void facade.exportFile("pdf")} icon={<Download size={16} />}>Exportar PDF</PeractButton>
          </div>
        </div>
        {facade.exporting && <p role="status" className="mt-3 text-sm peract-font-color-muted">Gerando arquivo...</p>}
        {facade.tables.length > 0 && <p className="mt-3 text-xs peract-font-color-muted">Na prévia, arraste pela alça ou use as setas do teclado para reorganizar os produtos.</p>}
        {facade.tables.length === 0 ? <p className="mt-4 text-sm peract-font-color-muted">A prévia aparecerá após a seleção.</p> : facade.tables.map(table =>
          <PriceExportPreviewTable key={table.title} table={table} reorderItem={facade.reorderItem} />)}
      </PeractCard>
    </>}
  </div>;
}
