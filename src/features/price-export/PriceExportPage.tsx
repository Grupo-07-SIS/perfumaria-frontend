import { ArrowDown, ArrowUp, Download, FileSpreadsheet, Trash2 } from "lucide-react";
import { PeractButton } from "../../shared/components/peract-button";
import { PeractCard } from "../../shared/components/peract-card";
import { PeractInput } from "../../shared/components/peract-input";
import { PeractNativeSelect } from "../../shared/components/peract-select";
import { PeractTableRoot, PeractTableHeader, PeractTableRow, PeractTableHead, PeractTableBody, PeractTableCell } from "../../shared/components/peract-table";
import { usePriceExportFacade } from "./facade/usePriceExportFacade";
import { formatPrice } from "./services/price-export.service";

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
        <PeractCard className="p-4">
          <h2 data-tour="tour-price-export-selection" className="text-base font-medium peract-font-color-default">1. Selecione os produtos</h2>
          <p className="mb-4 mt-1 text-xs peract-font-color-muted">Somente perfumes e Body Splash com preços fracionados cadastrados aparecem aqui.</p>
          <PeractInput type="text" value={facade.search} onValueChange={facade.setSearch} placeholder="Buscar por nome">Buscar produto</PeractInput>
          <div className="mt-3 max-h-[13.5rem] space-y-1 overflow-y-auto" aria-label="Produtos disponíveis">
            {facade.filtered.length === 0 ? <p className="py-4 text-sm peract-font-color-muted">{facade.items.length ? "Nenhum produto encontrado." : "Não há preços fracionados cadastrados."}</p> : facade.filtered.map(item =>
              <label key={item.key} className="flex h-10 cursor-pointer items-center gap-3 rounded-lg border peract-border-color px-3 py-2 text-sm">
                <input type="checkbox" checked={facade.selectedKeys.includes(item.key)} onChange={() => facade.toggleItem(item.key)} className="h-4 w-4 accent-[#70243f]" />
                <span className="min-w-0 flex-1 truncate" title={item.name}>{item.name}</span>
                <span className="shrink-0 text-xs peract-font-color-muted">{item.type === "perfume" ? "Perfume" : "Body Splash"}</span>
              </label>)}
          </div>
        </PeractCard>
        <PeractCard className="p-4">
          <h2 data-tour="tour-price-export-order" className="text-base font-medium peract-font-color-default">2. Organize a ordem</h2>
          <p className="mb-3 mt-1 text-xs peract-font-color-muted">Use as setas para definir a ordem das linhas. Em tabelas separadas, a ordem é mantida dentro de cada tipo.</p>
          {facade.selected.length === 0 ? <p className="py-4 text-sm peract-font-color-muted">Selecione produtos para organizar a ficha.</p> :
            <ol className="max-h-80 space-y-2 overflow-y-auto">
              {facade.selected.map((item, index) => <li key={item.key} className="flex items-center gap-2 rounded-lg border peract-border-color p-2">
                <span className="w-6 shrink-0 text-center text-xs peract-font-color-muted">{index + 1}</span>
                <span className="min-w-0 flex-1 break-words text-sm">{item.name} <span className="text-xs peract-font-color-muted">({item.type === "perfume" ? "Perfume" : "Body Splash"})</span></span>
                <PeractButton theme="secondary" size="icon" action={() => facade.moveItem(index, -1)} disabled={index === 0} aria-label={`Subir ${item.name}`} title="Subir"><ArrowUp size={16} /></PeractButton>
                <PeractButton theme="secondary" size="icon" action={() => facade.moveItem(index, 1)} disabled={index === facade.selected.length - 1} aria-label={`Descer ${item.name}`} title="Descer"><ArrowDown size={16} /></PeractButton>
                <PeractButton theme="secondary" size="icon" action={() => facade.toggleItem(item.key)} aria-label={`Remover ${item.name}`} title="Remover"><Trash2 size={16} /></PeractButton>
              </li>)}
            </ol>}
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
        {facade.tables.length === 0 ? <p className="mt-4 text-sm peract-font-color-muted">A prévia aparecerá após a seleção.</p> : facade.tables.map(table =>
          <section key={table.title} className="mt-5">
            <h3 className="mb-2 text-sm font-medium">{table.title}</h3>
            <div className="overflow-x-auto">
              <PeractTableRoot className="w-full min-w-max">
                <PeractTableHeader><PeractTableRow><PeractTableHead className="px-3 py-2 text-left">Produto</PeractTableHead>{table.volumes.map(volume => <PeractTableHead key={volume} className="px-3 py-2 text-right">{volume} ml</PeractTableHead>)}</PeractTableRow></PeractTableHeader>
                <PeractTableBody>{table.items.map(item => <PeractTableRow key={item.key}><PeractTableCell className="px-3 py-2">{item.name}</PeractTableCell>{table.volumes.map(volume => <PeractTableCell key={volume} className="px-3 py-2 text-right">{item.prices[volume] === undefined ? "—" : formatPrice(item.prices[volume])}</PeractTableCell>)}</PeractTableRow>)}</PeractTableBody>
              </PeractTableRoot>
            </div>
          </section>)}
      </PeractCard>
    </>}
  </div>;
}
