import { AlertCircle, ChevronDown, ChevronUp, PackageX, Pencil, Trash2 } from "lucide-react";
import { CheckCircle } from "lucide-react";
import { PeractButton, PeractButtonPrimitive } from "../../../shared/components/peract-button";
import { PeractCard } from "../../../shared/components/peract-card";
import { PeractPagination } from "../../../shared/components/peract-pagination";
import { PeractTable, PeractTableCell, PeractTableRow } from "../../../shared/components/peract-table";
import { PeractTag } from "../../../shared/components/peract-tag";
import { PRODUCTS_PAGE_SIZE } from "../config/products.config";
import type { ProductDeleteTarget, ProductFormTarget, ProductListItem, ProductSortField, ProductStockStatus } from "../models/products.models";
import { formatCurrency } from "../../../shared/utils/currency";
const statusConfig: Record<ProductStockStatus, {
  bg: string;
  color: string;
  icon: React.ReactNode;
  label: string;
}> = {
  critico: {
    bg: "#fef3c7",
    color: "#92400e",
    icon: <AlertCircle size={12} />,
    label: "Crítico"
  },
  esgotado: {
    bg: "#fee2e2",
    color: "#991b1b",
    icon: <PackageX size={12} />,
    label: "Esgotado"
  },
  ok: {
    bg: "#dcfce7",
    color: "#166534",
    icon: <CheckCircle size={12} />,
    label: "OK"
  }
};
interface ProductsTableProps {
  currentPage: number;
  onCreateProduct: () => void;
  onDeleteProduct: (target: ProductDeleteTarget) => void;
  onEditProduct: (target: ProductFormTarget) => void;
  onPageChange: (page: number) => void;
  onSort: (field: ProductSortField) => void;
  products: ProductListItem[];
  sortAscending: boolean;
  sortField: ProductSortField;
  totalPages: number;
  totalProducts: number;
  itemName?: "Perfume" | "Body Splash";
}
function SortIcon({
  active,
  ascending
}: {
  active: boolean;
  ascending: boolean;
}) {
  if (!active) {
    return <ChevronDown size={13} className="opacity-30" />;
  }
  return ascending ? <ChevronUp size={13} /> : <ChevronDown size={13} />;
}

function marginColor(margin: number) {
  return margin > 0 ? "text-green-700" : margin < 0 ? "text-red-700" : "text-black";
}

export function ProductsTable({
  currentPage,
  onCreateProduct,
  onDeleteProduct,
  onEditProduct,
  onPageChange,
  onSort,
  products,
  sortAscending,
  sortField,
  totalPages,
  totalProducts,
  itemName = "Perfume"
}: ProductsTableProps) {
  const singular = itemName === "Perfume" ? "perfume" : "Body Splash";
  const plural = itemName === "Perfume" ? "perfumes" : "Body Splash";
  const firstProduct = products.length === 0 ? 0 : (currentPage - 1) * PRODUCTS_PAGE_SIZE + 1;
  const lastProduct = products.length === 0 ? 0 : firstProduct + products.length - 1;
  const pagination = <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs peract-font-color-muted">Exibindo {firstProduct} a {lastProduct} de {totalProducts} {plural}</p>
      <PeractPagination currentPage={currentPage} onPageChange={onPageChange} targetSelection="products-section" totalPages={totalPages} />
    </div>;
  const renderActions = (product: ProductListItem) => <div className="flex items-center gap-1">
      <PeractButtonPrimitive onClick={() => onEditProduct(product)} className="p-1.5 rounded-lg peract-font-color-muted transition-colors hover:bg-gray-100" variant="plain" size="plain" title="Editar" aria-label="Editar"><Pencil size={15} /></PeractButtonPrimitive>
      <PeractButtonPrimitive onClick={() => onDeleteProduct({
      id: product.id,
      nome: product.nome,
      categoriaNome: product.categoriaNome
    })} className="p-1.5 rounded-lg peract-font-color-muted transition-colors hover:bg-red-50 hover:text-red-600" variant="plain" size="plain" title="Excluir" aria-label="Excluir"><Trash2 size={15} /></PeractButtonPrimitive>
    </div>;
  return <>
      <div className="hidden md:block [&_thead_tr]:bg-stone-50 [&_thead_button]:text-xs">
        <PeractTable data={products} emptyState={<div className="flex flex-col items-center gap-2"><PackageX size={32} className="text-gray-300" /><p>Nenhum {singular} encontrado.</p><PeractButton action={onCreateProduct} size="sm">Criar primeiro {singular}</PeractButton></div>} footer={pagination} header={[{
        name: itemName,
        value: "nome",
        orderColumn: true
      }, {
        name: "Marca",
        value: "marca",
        orderColumn: true
      }, {
        name: "Categoria",
        value: "categoriaNome",
        orderColumn: true
      }, {
        name: "Volume",
        value: "volume",
        orderColumn: true
      }, {
        name: "Estoque",
        value: "estoqueAtual",
        orderColumn: true
      }, {
        name: "P. Venda",
        value: "precoVenda",
        orderColumn: true
      }, {
        name: "P. Compra",
        value: "precoCompra",
        orderColumn: true
      }, {
        name: "Margem",
        value: "margem",
        orderColumn: true
      }, {
        name: "Status",
        value: "estoqueStatus",
        orderColumn: true
      }, {
        name: "Ações",
        value: "actions"
      }]} onOrderColumn={field => onSort(field as ProductSortField)} renderHeaderLabel={column => column.orderColumn ? <div className="flex items-center gap-1">{column.name}<SortIcon active={sortField === column.value} ascending={sortAscending} /></div> : column.name} renderRow={product => {
        const status = statusConfig[product.estoqueStatus];
        return <PeractTableRow key={product.id} className="transition-colors hover:bg-gray-50/50">
                <PeractTableCell className="max-w-[18rem] truncate px-4 py-3 text-sm font-medium peract-font-color-default" title={product.nome}>{product.nome}</PeractTableCell>
                <PeractTableCell className="px-4 py-3 text-sm text-gray-600">{product.marca || <span className="text-gray-300">—</span>}</PeractTableCell>
                <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{product.categoriaNome}</PeractTableCell>
                <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{product.volumeLabel ?? <span className="text-gray-300">—</span>}</PeractTableCell>
                <PeractTableCell className="px-4 py-3 text-sm font-medium peract-font-color-default">{product.estoqueAtual}</PeractTableCell>
                <PeractTableCell className="whitespace-nowrap px-4 py-3 text-sm text-gray-700">{formatCurrency(product.precoVenda)}</PeractTableCell>
                <PeractTableCell className="whitespace-nowrap px-4 py-3 text-sm peract-font-color-muted">{product.precoCompra != null ? formatCurrency(product.precoCompra) : <span className="text-gray-300">—</span>}</PeractTableCell>
                <PeractTableCell className="px-4 py-3 text-sm text-gray-700">{product.margemCalculada !== null ? <span className={marginColor(product.margemCalculada)}>{product.margemCalculada.toFixed(1)}%</span> : <span className="text-gray-300">—</span>}</PeractTableCell>
                <PeractTableCell className="px-4 py-3"><span className="inline-flex items-center gap-1 text-sm whitespace-nowrap" style={{ color: status.color }}>{status.icon}{status.label}</span></PeractTableCell>
                <PeractTableCell className="px-4 py-3">{renderActions(product)}</PeractTableCell>
              </PeractTableRow>;
      }} />
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {products.length === 0 ? <div className="rounded-xl border peract-border-color peract-bg-card py-12 text-center text-sm peract-font-color-muted">Nenhum {singular} encontrado.</div> : products.map(product => {
        const status = statusConfig[product.estoqueStatus];
        return <PeractCard key={product.id} className="p-4 shadow-sm">
              <div className="mb-2 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium peract-font-color-default">{product.nome}</p>
                  <p className="text-xs peract-font-color-muted">{product.marca || "Sem marca"} · {product.categoriaNome}</p>
                </div>
                <PeractTag className="shrink-0 border-0" icon={status.icon} style={{
              background: status.bg,
              color: status.color
            }}>{status.label}</PeractTag>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2">
                <div><p className="text-xs peract-font-color-muted">Estoque</p><p className="text-sm font-medium peract-font-color-default">{product.estoqueAtual}</p></div>
                <div><p className="text-xs peract-font-color-muted">P. Venda</p><p className="text-sm text-gray-700">{formatCurrency(product.precoVenda)}</p></div>
                <div><p className="text-xs peract-font-color-muted">P. Compra</p><p className="text-sm text-gray-700">{product.precoCompra != null ? formatCurrency(product.precoCompra) : "—"}</p></div>
                <div><p className="text-xs peract-font-color-muted">Margem</p>{product.margemCalculada !== null ? <PeractTag className={marginColor(product.margemCalculada)} type={product.margemCalculada >= 35 ? "success" : "warning"}>{product.margemCalculada.toFixed(1)}%</PeractTag> : <span className="text-sm text-gray-300">—</span>}</div>
                <div><p className="text-xs peract-font-color-muted">Volume</p><p className="text-sm text-gray-700">{product.volumeLabel ?? <span className="text-xs italic text-gray-300">—</span>}</p></div>
                <div><p className="text-xs peract-font-color-muted">Total listado</p><p className="text-sm text-gray-700">{totalProducts}</p></div>
              </div>

              <div className="mt-3 flex gap-2 border-t border-gray-50 pt-3">
                <PeractButton action={() => onEditProduct(product)} className="flex-1 text-gray-600" size="sm" theme="secondary">Editar</PeractButton>
                <PeractButton action={() => onDeleteProduct({
              id: product.id,
              nome: product.nome,
              categoriaNome: product.categoriaNome
            })} className="border-red-200 text-red-600 hover:bg-red-50" size="sm" theme="secondary"><Trash2 size={13} /></PeractButton>
              </div>
            </PeractCard>;
      })}
      </div>

      <div className="mt-4 md:hidden">
        {pagination}
      </div>
    </>;
}
