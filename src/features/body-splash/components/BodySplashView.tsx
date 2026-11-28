import type { useBodySplashFacade } from "../facade/useBodySplashFacade";
import { BodySplashModal } from "./BodySplashModal";
import { BodySplashProductModal } from "./BodySplashProductModal";
import { BodySplashSectionHeader } from "./BodySplashSectionHeader";
import { BodySplashStockList } from "./BodySplashStockList";
import { DeleteConfirm } from "./DeleteConfirm";
import { PeractButtonPrimitive } from "../../../shared/components/peract-button";
import { PeractTag } from "../../../shared/components/peract-tag";
import { exportCSV, toStockItemForm } from "../services/body-splash.service";
import { Download, Droplets, Plus, Sparkles, Search, Pencil, Trash2 } from "lucide-react";

/* ─── Brand accent ─── */

/* ─── Brand accent ─── */
import { ACC, VOLUMES } from "../config/body-splash.config";
/* ─── Brand accent ─── */
import { PeractCard } from "../../../shared/components/peract-card";
/* ─── Brand accent ─── */
import { PeractInputControl } from "../../../shared/components/peract-input";
import { PeractTableRoot, PeractTableHeader, PeractTableRow, PeractTableHead, PeractTableBody, PeractTableCell } from "../../../shared/components/peract-table";
import { PeractPaginationFooter } from "../../../shared/components/peract-pagination";
/* ─── Brand accent ─── */

export function BodySplashView({
  confirmDelete,
  productOptions,
  categories,
  isLoading,
  error,
  showModal,
  setShowModal,
  showProductModal,
  setShowProductModal,
  editItem,
  setEditItem,
  deleteItem,
  setDeleteItem,
  editStockItem,
  setEditStockItem,
  deleteStockItem,
  setDeleteStockItem,
  confirmDeleteStockItem,
  search,
  setSearch,
  submitSearch,
  filtered,
  handleSave,
  handleCreateProduct,
  fmt,
  canManagePrices,
  currentPage,
  setCurrentPage,
  totalElements,
  totalPages,
  firstItem,
  lastItem,
}: ReturnType<typeof useBodySplashFacade> & { canManagePrices: boolean }) {
  const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
  const stockItems = normalizedSearch
    ? productOptions.filter(item => item.nome.toLocaleLowerCase("pt-BR").includes(normalizedSearch))
    : productOptions;
  const closeStockModal = () => {
    setShowProductModal(false);
    setEditStockItem(null);
  };
  return <div className="p-4 lg:p-6 max-w-[1400px] mx-auto">
      {canManagePrices && (showModal || editItem) && <BodySplashModal onClose={() => {
      setShowModal(false);
      setEditItem(null);
    }} onSave={handleSave} productOptions={productOptions} edit={editItem ?? undefined} />}
    {canManagePrices && (showProductModal || editStockItem) && <BodySplashProductModal key={editStockItem?.id ?? "novo"} categories={categories} initialValues={editStockItem ? toStockItemForm(editStockItem) : undefined} onClose={closeStockModal} onSave={handleCreateProduct} />}
      {canManagePrices && deleteItem && <DeleteConfirm nome={deleteItem.produto} onClose={() => setDeleteItem(null)} onConfirm={confirmDelete} />}
      {canManagePrices && deleteStockItem && <DeleteConfirm nome={deleteStockItem.nome} title="Excluir Body Splash inteiro" warning="Se este item tiver preços por frasco, eles também serão removidos." onClose={() => setDeleteStockItem(null)} onConfirm={confirmDeleteStockItem} />}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 data-tour="tour-body-splash-header" className="peract-font-color-default">Body Splash</h1>
          <p className="text-xs peract-font-color-muted mt-0.5">Estoque de frascos inteiros e precificação fracionada por volumetria</p>
        </div>
        <div className="flex items-center gap-2 self-start flex-wrap">
          <PeractButtonPrimitive onClick={() => exportCSV(filtered)} className="flex items-center gap-2 px-4 py-2 rounded-lg border peract-border-color text-sm text-gray-700 hover:bg-gray-50 transition-colors" variant="plain" size="plain">
            <Download size={15} /> Exportar Tabela
          </PeractButtonPrimitive>
          {canManagePrices && <PeractButtonPrimitive onClick={() => setShowProductModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg border peract-border-color text-sm peract-font-color-default" variant="plain" size="plain">
            <Plus size={16} /> Novo Body Splash
          </PeractButtonPrimitive>}
          {canManagePrices && <PeractButtonPrimitive onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm hover:opacity-90 peract-bg-primary" variant="plain" size="plain">
            <Plus size={16} /> Cadastrar preços
          </PeractButtonPrimitive>}
        </div>
      </div>

      {/* Info banner */}
      <div className="rounded-xl border px-4 py-3 mb-4 flex items-start gap-3" style={{
      background: `${ACC}12`,
      borderColor: `${ACC}30`
    }}>
        <Sparkles size={15} className="mt-0.5 shrink-0 peract-font-color-accent" />
        <div>
          <p className="text-sm font-medium peract-font-color-default">Estoque e frascos — Body Splash</p>
          <p className="text-xs peract-font-color-muted mt-0.5">
            Cadastre o Body Splash inteiro em "Novo Body Splash". Para vender por frasco, use "Cadastrar preços" e vincule o item a preços de 10ml a 30ml.
          </p>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-600 mb-4">{error}</p>}
      {isLoading && <p className="text-sm peract-font-color-muted mb-4">Carregando preços de Body Splash...</p>}

      {/* Search */}
      <PeractCard data-tour="tour-body-splash-search" className="peract-bg-card rounded-xl border peract-border-color p-3 mb-4 shadow-sm">
        <div className="flex items-center gap-2 border peract-border-color rounded-lg px-3 py-2 max-w-sm">
          <Search size={15} className="peract-font-color-muted shrink-0" />
          <PeractInputControl type="search" placeholder="Buscar por nome do body splash..." value={search} onChange={e => setSearch(e.target.value)} onKeyDown={event => {
          if (event.key === "Enter") void submitSearch();
        }} className="text-sm outline-none flex-1 peract-font-color-default placeholder:text-gray-400" />
        </div>
      </PeractCard>

      <BodySplashStockList canManage={canManagePrices} fmt={fmt} items={stockItems} onDelete={setDeleteStockItem} onEdit={setEditStockItem} searchTerm={normalizedSearch} />

      <BodySplashSectionHeader description="Preços por volumetria (10ml, 15ml, 20ml, 25ml e 30ml) vinculados a um Body Splash do estoque." tag={<PeractTag icon={<Droplets size={10} />} type="accent">Fracionado</PeractTag>}>
        Frascos fracionados
      </BodySplashSectionHeader>

      <div data-tour="tour-body-splash-table">
      {/* Table desktop */}
      <PeractCard className="hidden md:block peract-bg-card rounded-xl border peract-border-color shadow-sm">
        <div className="overflow-auto max-h-[520px]">
          <PeractTableRoot aria-label="Body Splash fracionados" className="w-full">
            <PeractTableHeader className="sticky top-0 z-10">
              <PeractTableRow className="peract-bg-secondary">
                {["Body Splash Vinculado", "Frasco 10ml", "Frasco 15ml", "Frasco 20ml", "Frasco 25ml", "Frasco 30ml", "Ações"].map(h => <PeractTableHead key={h} className="text-left px-4 py-3 text-xs font-medium peract-font-color-muted whitespace-nowrap">{h}</PeractTableHead>)}
              </PeractTableRow>
            </PeractTableHeader>
            <PeractTableBody className="divide-y divide-gray-50">
              {filtered.length === 0 ? <PeractTableRow>
                  <PeractTableCell colSpan={7} className="text-center py-16 peract-font-color-muted text-sm">
                    <div className="flex flex-col items-center gap-2">
                      <Sparkles size={32} className="text-gray-300" />
                      <p>Nenhum body splash cadastrado.</p>
                      {canManagePrices && <PeractButtonPrimitive onClick={() => setShowModal(true)} className="mt-1 text-xs px-3 py-1.5 rounded-lg text-white hover:opacity-90 peract-bg-accent" variant="plain" size="plain">
                        Cadastrar primeiro body splash
                      </PeractButtonPrimitive>}
                    </div>
                  </PeractTableCell>
                </PeractTableRow> : filtered.map(d => <PeractTableRow key={d.id} className="hover:bg-gray-50/50 transition-colors">
                  <PeractTableCell className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0" style={{
                    background: `${ACC}18`
                  }}>
                        <Sparkles size={13} className="peract-font-color-accent" />
                      </div>
                      <span className="max-w-[18rem] truncate text-sm font-medium peract-font-color-default" title={d.produto}>{d.produto}</span>
                    </div>
                  </PeractTableCell>
                  {/* Sem destaque de cor em nenhuma coluna de preço */}
                  <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{fmt(d.preco10ml)}</PeractTableCell>
                  <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{fmt(d.preco15ml)}</PeractTableCell>
                  <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{fmt(d.preco20ml)}</PeractTableCell>
                  <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{fmt(d.preco25ml)}</PeractTableCell>
                  <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{fmt(d.preco30ml)}</PeractTableCell>
                  <PeractTableCell className="px-4 py-3">
                    {canManagePrices && <div className="flex items-center gap-1">
                      <PeractButtonPrimitive onClick={() => setEditItem(d)} className="p-1.5 rounded-lg peract-font-color-muted transition-colors" onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.background = `${ACC}18`;
                    (e.currentTarget as HTMLElement).style.color = ACC;
                  }} onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.background = "";
                    (e.currentTarget as HTMLElement).style.color = "";
                  }} title="Editar" variant="plain" size="plain" aria-label="Editar">
                        <Pencil size={15} />
                      </PeractButtonPrimitive>
                      <PeractButtonPrimitive onClick={() => setDeleteItem(d)} className="p-1.5 rounded-lg peract-font-color-muted transition-colors hover:bg-red-50 hover:text-red-600" title="Excluir" variant="plain" size="plain" aria-label="Excluir">
                        <Trash2 size={15} />
                      </PeractButtonPrimitive>
                    </div>}
                  </PeractTableCell>
                </PeractTableRow>)}
            </PeractTableBody>
          </PeractTableRoot>
        </div>
        <div className="px-4 py-3 border-t border-gray-50">
          <PeractPaginationFooter currentPage={currentPage} onPageChange={page => void setCurrentPage(page)} totalPages={totalPages} firstItem={firstItem} lastItem={lastItem} totalItems={totalElements}>body splash(es)</PeractPaginationFooter>
        </div>
      </PeractCard>

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-3">
        {filtered.length === 0 ? <PeractCard className="text-center py-12 peract-font-color-muted text-sm peract-bg-card rounded-xl border peract-border-color">
            Nenhum body splash cadastrado.
          </PeractCard> : filtered.map(d => <PeractCard key={d.id} className="peract-bg-card rounded-xl border peract-border-color p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{
              background: `${ACC}18`
            }}>
                  <Sparkles size={15} className="peract-font-color-accent" />
                </div>
                <p className="min-w-0 truncate text-sm font-medium peract-font-color-default" title={d.produto}>{d.produto}</p>
              </div>
              {canManagePrices && <div className="flex items-center gap-1">
                <PeractButtonPrimitive onClick={() => setEditItem(d)} className="p-1.5 rounded-lg peract-font-color-muted hover:bg-gray-100" variant="plain" size="plain" aria-label="Editar">
                  <Pencil size={15} />
                </PeractButtonPrimitive>
                <PeractButtonPrimitive onClick={() => setDeleteItem(d)} className="p-1.5 rounded-lg peract-font-color-muted hover:bg-red-50 hover:text-red-600" variant="plain" size="plain" aria-label="Excluir">
                  <Trash2 size={15} />
                </PeractButtonPrimitive>
              </div>}
            </div>
            {/* Todas as colunas com a mesma cor */}
            <div className="grid grid-cols-5 gap-2 p-2 rounded-lg peract-bg-accent-soft">
              {VOLUMES.map(({
            key,
            label
          }) => <div key={key} className="text-center">
                  <p className="text-xs peract-font-color-muted">{label}</p>
                  <p className="text-xs font-medium text-gray-700">R${(d[key] as number).toFixed(0)}</p>
                </div>)}
            </div>
          </PeractCard>)}
      </div>
          <PeractPaginationFooter className="mt-4 md:hidden" currentPage={currentPage} onPageChange={page => void setCurrentPage(page)} totalPages={totalPages} firstItem={firstItem} lastItem={lastItem} totalItems={totalElements}>body splash(es)</PeractPaginationFooter>
      </div>
    </div>;
}
