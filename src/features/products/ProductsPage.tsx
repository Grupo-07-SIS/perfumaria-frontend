import { AlertCircle, Plus } from "lucide-react";
import { PeractButton } from "../../shared/components/peract-button";
import { DeleteProductModal } from "./components/DeleteProductModal";
import { ProductFormModal } from "./components/ProductFormModal";
import { ProductsFilters } from "./components/ProductsFilters";
import { ProductsTable } from "./components/ProductsTable";
import { useProductsFacade } from "./facade/useProductsFacade";
import type { ProductType } from "./models/products.models";
function getDefaultFormValues(product: NonNullable<ReturnType<typeof useProductsFacade>["formTarget"]>) {
  return {
    categoriaId: String(product.categoriaId),
    estoqueAtual: String(product.estoqueAtual),
    hasVolume: Boolean(product.volume && product.medida),
    marca: product.marca,
    medida: product.medida ?? "ML",
    nome: product.nome,
    precoCompra: product.precoCompra != null ? String(product.precoCompra) : "",
    precoVenda: String(product.precoVenda),
    volume: product.volume ? String(product.volume) : ""
  } as const;
}
export function ProductsPage({ tipoProduto = "PERFUME" }: { tipoProduto?: Extract<ProductType, "PERFUME" | "BODY_SPLASH"> }) {
  const facade = useProductsFacade(tipoProduto);
  const isBodySplash = tipoProduto === "BODY_SPLASH";
  const itemName = isBodySplash ? "Body Splash" : "perfume";
  const heading = isBodySplash ? "Body Splash" : "Perfumes";
  return <div className="mx-auto max-w-[1400px] p-4 lg:p-6" id="products-section">
      {facade.isFormOpen ? <ProductFormModal itemName={itemName} categories={facade.categoryOptions} defaultValues={facade.formTarget ? getDefaultFormValues(facade.formTarget) : undefined} onClose={facade.closeForm} onSave={facade.submitProduct} submitting={facade.isSubmitting} title={`${facade.formTarget ? "Editar" : "Novo"} ${isBodySplash ? "Body Splash" : "Perfume"}`} /> : null}

      {facade.deleteTarget ? <DeleteProductModal itemName={itemName} categoriaNome={facade.deleteTarget.categoriaNome} nome={facade.deleteTarget.nome} onClose={facade.closeDeleteConfirm} onConfirm={() => void facade.confirmDelete()} submitting={facade.isDeleteSubmitting} /> : null}

      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 data-tour="tour-products-header" className="peract-font-color-default">Estoque – {heading}</h1>
          <nav className="mt-0.5 text-xs peract-font-color-muted">Estoque &rsaquo; <span className="text-[#70243f]">{heading}</span> &rsaquo; Frascos inteiros</nav>
        </div>
        <PeractButton action={facade.openCreateForm} className="self-start" icon={<Plus size={16} />}>Novo {itemName}</PeractButton>
      </div>

      {facade.error ? <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {facade.error}
          {facade.stockThresholdsError ? <PeractButton action={facade.reloadStockThresholds} className="ml-3" size="sm" theme="secondary">Tentar novamente</PeractButton> : null}
        </div> : null}

      {!facade.stockThresholdsLoading && !facade.stockThresholdsError ? <div className="mb-4 flex w-fit items-center gap-2 rounded-lg border peract-border-color peract-bg-card px-3 py-2 text-xs peract-font-color-muted shadow-sm">
        <AlertCircle size={13} className="text-amber-500" />
        Status Crítico: estoque ≤ <strong className="mx-1 text-gray-600">{facade.criticalThreshold}</strong> · Esgotado quando = 0
      </div> : null}

      <div data-tour="tour-products-filters"><ProductsFilters itemName={isBodySplash ? "Body Splash" : "perfumes"} categoryTabs={facade.categoryTabs} onCategoryChange={facade.setSelectedCategory} onSearchChange={facade.setSearch} onSearchSubmit={() => void facade.submitSearch()} onStatusChange={facade.setStatusFilter} search={facade.search} selectedCategory={facade.selectedCategory} statusFilter={facade.statusFilter} /></div>

      {!facade.stockThresholdsLoading && !facade.stockThresholdsError ? <div data-tour="tour-products-table"><ProductsTable itemName={isBodySplash ? "Body Splash" : "Perfume"} currentPage={facade.currentPage} onCreateProduct={facade.openCreateForm} onDeleteProduct={facade.openDeleteConfirm} onEditProduct={facade.openEditForm} onPageChange={facade.setCurrentPage} onSort={facade.toggleSort} products={facade.paginatedProducts} sortAscending={facade.sortAscending} sortField={facade.sortField} totalPages={facade.totalPages} totalProducts={facade.filteredProductsCount} /></div> : null}

      {facade.stockThresholdsLoading ? <p className="mt-4 text-sm peract-font-color-muted" role="status">Carregando limite de estoque...</p> : facade.isLoading && !facade.stockThresholdsError ? <p className="mt-4 text-sm peract-font-color-muted">Carregando {isBodySplash ? "Body Splash" : "perfumes"}...</p> : null}
    </div>;
}
