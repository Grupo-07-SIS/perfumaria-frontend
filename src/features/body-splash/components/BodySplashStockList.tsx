import { useEffect } from "react";
import { Package, Pencil, Ruler, Trash2 } from "lucide-react";
import { ACC, BODY_SPLASH_PAGE_SIZE } from "../config/body-splash.config";
import { PeractButton, PeractButtonPrimitive } from "../../../shared/components/peract-button";
import { PeractCard } from "../../../shared/components/peract-card";
import { PeractPaginationFooter } from "../../../shared/components/peract-pagination";
import { PeractTable, PeractTableCell, PeractTableRow } from "../../../shared/components/peract-table";
import { PeractTag } from "../../../shared/components/peract-tag";
import { usePagination } from "../../../shared/hooks/usePagination";
import type { BodySplashProductOption } from "../models/body-splash.models";
import { BodySplashSectionHeader } from "./BodySplashSectionHeader";

interface BodySplashStockListProps {
  canManage: boolean;
  fmt: (value: number) => string;
  items: BodySplashProductOption[];
  onDelete: (item: BodySplashProductOption) => void;
  onEdit: (item: BodySplashProductOption) => void;
  searchTerm: string;
}

const EMPTY_MESSAGE = "Nenhum Body Splash inteiro cadastrado.";

function highlightAction(element: HTMLElement, active: boolean) {
  element.style.background = active ? `${ACC}18` : "";
  element.style.color = active ? ACC : "";
}

function VolumeTag({ volume }: { volume?: number }) {
  if (!volume) return <span className="text-xs italic text-gray-300">—</span>;
  return <PeractTag className="w-fit bg-blue-50 text-blue-600" icon={<Ruler size={10} />}>{volume}ml</PeractTag>;
}

export function BodySplashStockList({ canManage, fmt, items, onDelete, onEdit, searchTerm }: BodySplashStockListProps) {
  const { currentPage, setCurrentPage, totalPages, firstItem, lastItem, totalItems, paginatedItems } = usePagination(items, BODY_SPLASH_PAGE_SIZE);
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);
  const pagination = (className?: string) => <PeractPaginationFooter className={className} currentPage={currentPage} firstItem={firstItem} lastItem={lastItem} onPageChange={setCurrentPage} totalItems={totalItems} totalPages={totalPages}>frasco(s) inteiro(s)</PeractPaginationFooter>;

  const renderActions = (item: BodySplashProductOption) => canManage && <div className="flex items-center gap-1">
      <PeractButtonPrimitive aria-label={`Editar Body Splash inteiro ${item.nome}`} className="p-1.5 rounded-lg peract-font-color-muted transition-colors" onClick={() => onEdit(item)} onMouseEnter={event => highlightAction(event.currentTarget, true)} onMouseLeave={event => highlightAction(event.currentTarget, false)} size="plain" title="Editar" variant="plain">
        <Pencil size={15} />
      </PeractButtonPrimitive>
      <PeractButtonPrimitive aria-label={`Excluir Body Splash inteiro ${item.nome}`} className="p-1.5 rounded-lg peract-font-color-muted transition-colors hover:bg-red-50 hover:text-red-600" onClick={() => onDelete(item)} size="plain" title="Excluir" variant="plain">
        <Trash2 size={15} />
      </PeractButtonPrimitive>
    </div>;

  return <section data-tour="tour-body-splash-stock" aria-label="Body Splash inteiros" className="mb-6">
      <BodySplashSectionHeader description="Itens do estoque vendidos no frasco original, sem fracionamento." tag={<PeractTag icon={<Package size={10} />} type="accent">Frasco</PeractTag>}>
        Frascos inteiros
      </BodySplashSectionHeader>

      <div className="hidden md:block">
        <PeractTable data={paginatedItems} emptyState={EMPTY_MESSAGE} footer={pagination()} header={[
        { name: "Body Splash", value: "nome" },
        { name: "Marca", value: "marca" },
        { name: "Família olfativa", value: "categoriaNome" },
        { name: "Volume", value: "volume" },
        { name: "Estoque", value: "estoqueAtual" },
        { name: "P. Venda", value: "precoVenda" },
        { name: "Ações", value: "actions" },
      ]} renderRow={item => <PeractTableRow key={item.id} className="transition-colors hover:bg-gray-50/50">
            <PeractTableCell className="px-4 py-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full peract-bg-secondary">
                  <Package size={13} className="peract-font-color-muted" />
                </div>
                <span className="max-w-[18rem] truncate text-sm font-medium peract-font-color-default" title={item.nome}>{item.nome}</span>
              </div>
            </PeractTableCell>
            <PeractTableCell className="px-4 py-3 text-sm text-gray-600">{item.marca || <span className="text-gray-300">—</span>}</PeractTableCell>
            <PeractTableCell className="px-4 py-3">{item.categoriaNome ? <PeractTag>{item.categoriaNome}</PeractTag> : <span className="text-gray-300">—</span>}</PeractTableCell>
            <PeractTableCell className="px-4 py-3"><VolumeTag volume={item.volume} /></PeractTableCell>
            <PeractTableCell className="px-4 py-3 text-sm font-medium peract-font-color-default">{item.estoqueAtual ?? 0}</PeractTableCell>
            <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{item.precoVenda === undefined ? "—" : fmt(item.precoVenda)}</PeractTableCell>
            <PeractTableCell className="px-4 py-3">{renderActions(item)}</PeractTableCell>
          </PeractTableRow>} />
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {items.length === 0 ? <PeractCard className="py-12 text-center text-sm peract-font-color-muted">{EMPTY_MESSAGE}</PeractCard> : paginatedItems.map(item => <PeractCard key={item.id} className="p-4 shadow-sm">
            <div className="mb-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium peract-font-color-default" title={item.nome}>{item.nome}</p>
                <p className="text-xs peract-font-color-muted">{item.marca || "Sem marca"}{item.categoriaNome ? ` · ${item.categoriaNome}` : ""}</p>
              </div>
              <VolumeTag volume={item.volume} />
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div><p className="text-xs peract-font-color-muted">Estoque</p><p className="text-sm font-medium peract-font-color-default">{item.estoqueAtual ?? 0}</p></div>
              <div><p className="text-xs peract-font-color-muted">P. Venda</p><p className="text-sm text-gray-700">{item.precoVenda === undefined ? "—" : fmt(item.precoVenda)}</p></div>
            </div>
            {canManage && <div className="mt-3 flex gap-2 border-t border-gray-50 pt-3">
                <PeractButton action={() => onEdit(item)} className="flex-1 text-gray-600" size="sm" theme="secondary">Editar</PeractButton>
                <PeractButton action={() => onDelete(item)} aria-label={`Excluir Body Splash inteiro ${item.nome}`} className="border-red-200 text-red-600 hover:bg-red-50" size="sm" theme="secondary"><Trash2 size={13} /></PeractButton>
              </div>}
          </PeractCard>)}
        {pagination()}
      </div>
    </section>;
}
