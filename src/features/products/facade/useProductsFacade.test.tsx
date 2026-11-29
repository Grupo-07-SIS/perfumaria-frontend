import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { actionToast } from "../../../shared/services/action-toast";

vi.mock("../../../shared/services/action-toast", () => ({ actionToast: { success: vi.fn(), error: vi.fn() } }));

const {
  createProductMock,
  fetchProductCategoriesMock,
  fetchProductCategoryIdsMock,
  fetchProductsMock,
  removeProductMock,
  updateProductMock,
  useAppMock,
} = vi.hoisted(() => ({
  createProductMock: vi.fn(),
  fetchProductCategoriesMock: vi.fn(),
  fetchProductCategoryIdsMock: vi.fn(),
  fetchProductsMock: vi.fn(),
  removeProductMock: vi.fn(),
  updateProductMock: vi.fn(),
  useAppMock: vi.fn(),
}));

vi.mock("../../../core/store/AppContext", () => ({
  useApp: useAppMock,
}));

vi.mock("../services/products.service", () => ({
  createProduct: createProductMock,
  fetchProductCategories: fetchProductCategoriesMock,
  fetchProductCategoryIds: fetchProductCategoryIdsMock,
  fetchProducts: fetchProductsMock,
  removeProduct: removeProductMock,
  updateProduct: updateProductMock,
}));

import { useProductsFacade } from "./useProductsFacade";
import type { Product } from "../models/products.models";

function productPage(content: Product[], number = 0, totalElements = content.length) {
  return { content, number, totalElements, totalPages: Math.ceil(totalElements / 10) };
}

describe("useProductsFacade", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    fetchProductCategoryIdsMock.mockResolvedValue([]);
    useAppMock.mockReturnValue({ stockThresholds: { critico: 6 } });
  });

  it("waits for the real limit and blocks stock filtering when it fails to load", async () => {
    fetchProductCategoriesMock.mockResolvedValue([]);
    fetchProductsMock.mockResolvedValue(productPage([]));
    useAppMock.mockReturnValue({ stockThresholds: { critico: 0 }, stockThresholdsLoading: true });
    const { result, rerender } = renderHook(() => useProductsFacade());
    expect(result.current.isLoading).toBe(true);
    expect(fetchProductsMock).not.toHaveBeenCalled();
    useAppMock.mockReturnValue({ stockThresholds: { critico: 0 }, stockThresholdsLoading: false, stockThresholdsError: "Falha ao carregar limite." });
    rerender();
    expect(result.current.error).toBe("Falha ao carregar limite.");
    expect(fetchProductsMock).not.toHaveBeenCalled();
    useAppMock.mockReturnValue({ stockThresholds: { critico: 10 }, stockThresholdsLoading: false, stockThresholdsError: "" });
    rerender();
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.setStatusFilter("critico"));
    await waitFor(() => expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ estoqueMin: 1, estoqueMax: 10 })));
  });

  it("loads products, derives stock status and filters them", async () => {
    fetchProductsMock.mockResolvedValue(productPage([
      { ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 9, id: 1, marca: "Chanel", nome: "Chance", precoVenda: 180 },
      { ativo: 1, categoriaId: 2, categoriaNome: "Body Splash", estoqueAtual: 0, id: 2, marca: "Peract", nome: "Fresh", precoVenda: 40 },
    ]));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Perfumes" }, { id: 2, nome: "Body Splash" }]);

    const { result } = renderHook(() => useProductsFacade());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchProductsMock).toHaveBeenCalledWith(expect.objectContaining({ nome: "", ordenacao: "dataCadastro,desc", page: 0 }));

    expect(result.current.products[0].estoqueStatus).toBe("ok");
    expect(result.current.products[1].estoqueStatus).toBe("esgotado");

    fetchProductsMock.mockResolvedValue(productPage([result.current.products[0]]));
    await act(async () => {
      result.current.setSearch("chance");
      result.current.setSelectedCategory("1");
      result.current.setStatusFilter("ok");
    });

    expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ categoriaId: 1, estoqueMin: 7, page: 0 }));
    expect(result.current.filteredProductsCount).toBe(1);
    expect(result.current.paginatedProducts[0].nome).toBe("Chance");
  });

  it("shows only occupied categories for the product type and refreshes them after changes", async () => {
    fetchProductsMock.mockResolvedValue(productPage([]));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Floral" }, { id: 2, nome: "Cítrico" }, { id: 3, nome: "Vazia" }]);
    fetchProductCategoryIdsMock.mockResolvedValueOnce([1]).mockResolvedValueOnce([1, 2]).mockResolvedValueOnce([2]).mockResolvedValueOnce([]);
    createProductMock.mockResolvedValue({ id: 5 });
    updateProductMock.mockResolvedValue({ id: 5 });
    removeProductMock.mockResolvedValue(5);
    const form = { categoriaId: "2", estoqueAtual: "1", hasVolume: false, marca: "", medida: "ML" as const, nome: "Lavanda", precoCompra: "", precoVenda: "40", volume: "" };
    const target = { ativo: 1, categoriaId: 1, categoriaNome: "Floral", estoqueAtual: 1, id: 5, marca: "", nome: "Lavanda", precoVenda: 40 };
    const { result } = renderHook(() => useProductsFacade("BODY_SPLASH"));

    await waitFor(() => expect(result.current.categoryTabs.map(tab => tab.nome)).toEqual(["Todos", "Floral"]));
    expect(result.current.categoryOptions).toHaveLength(3);
    expect(fetchProductCategoryIdsMock).toHaveBeenCalledWith("BODY_SPLASH");
    act(() => { result.current.setStatusFilter("critico"); result.current.setSearch("sem resultado"); });
    expect(result.current.categoryTabs.map(tab => tab.nome)).toEqual(["Todos", "Floral"]);
    expect(fetchProductCategoryIdsMock).toHaveBeenCalledTimes(1);

    await act(async () => { await result.current.submitProduct(form); });
    await waitFor(() => expect(result.current.categoryTabs.map(tab => tab.nome)).toEqual(["Todos", "Floral", "Cítrico"]));
    act(() => { result.current.setSelectedCategory("1"); result.current.openEditForm(target); });
    await act(async () => { await result.current.submitProduct(form); });
    await waitFor(() => expect(result.current.categoryTabs.map(tab => tab.nome)).toEqual(["Todos", "Cítrico"]));
    expect(result.current.selectedCategory).toBe("todos");
    act(() => result.current.openDeleteConfirm({ id: 5, nome: "Lavanda", categoriaNome: "Cítrico" }));
    await act(async () => { await result.current.confirmDelete(); });
    await waitFor(() => expect(result.current.categoryTabs.map(tab => tab.nome)).toEqual(["Todos"]));
  });

  it("reports failure to load category filters independently of the product list", async () => {
    fetchProductsMock.mockResolvedValue(productPage([]));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Floral" }]);
    fetchProductCategoryIdsMock.mockResolvedValueOnce([1]).mockRejectedValueOnce(new Error("offline"));
    removeProductMock.mockResolvedValue(1);
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.categoryTabs).toHaveLength(2));
    act(() => {
      result.current.setSelectedCategory("1");
      result.current.openDeleteConfirm({ id: 1, nome: "Lavanda", categoriaNome: "Floral" });
    });
    await act(async () => { await result.current.confirmDelete(); });
    await waitFor(() => expect(result.current.error).toBe("Não foi possível carregar os filtros de categoria."));
    expect(result.current.selectedCategory).toBe("todos");
    expect(result.current.categoryTabs).toEqual([{ id: "todos", nome: "Todos" }]);
  });

  it("loads and saves whole Body Splash items using their product type", async () => {
    fetchProductsMock.mockResolvedValue(productPage([]));
    fetchProductCategoriesMock.mockResolvedValue([]);
    createProductMock.mockResolvedValue({ id: 5 });
    updateProductMock.mockResolvedValue({ id: 5 });
    const form = { categoriaId: "1", estoqueAtual: "3", hasVolume: false, marca: "", medida: "ML" as const, nome: "Lavanda", precoCompra: "20", precoVenda: "40", volume: "" };
    const target = { ativo: 1, categoriaId: 1, categoriaNome: "Floral", estoqueAtual: 3, id: 5, marca: "", nome: "Lavanda", precoVenda: 40 };
    const { result } = renderHook(() => useProductsFacade("BODY_SPLASH"));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(fetchProductsMock).toHaveBeenCalledWith(expect.objectContaining({ tipoProduto: "BODY_SPLASH" }));
    await act(async () => { await result.current.submitProduct(form); });
    act(() => result.current.openEditForm(target));
    await act(async () => { await result.current.submitProduct(form); });
    expect(createProductMock).toHaveBeenCalledWith(form, "BODY_SPLASH");
    expect(updateProductMock).toHaveBeenCalledWith(target, form, "BODY_SPLASH");
  });

  it("fetches products remotely when pressing search or changing ordering", async () => {
    fetchProductsMock
      .mockResolvedValueOnce(productPage([{ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 9, id: 1, marca: "Chanel", nome: "Chance", precoVenda: 180 }]))
      .mockResolvedValueOnce(productPage([{ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 4, id: 2, marca: "Dior", nome: "Dior Homme", precoVenda: 210 }]))
      .mockResolvedValueOnce(productPage([{ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 4, id: 2, marca: "Dior", nome: "Dior Homme", precoVenda: 210 }]));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Perfumes" }]);

    const { result } = renderHook(() => useProductsFacade());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.setSearch("dior");
    });

    expect(fetchProductsMock).toHaveBeenCalledTimes(1);

    await act(async () => {
      await result.current.submitSearch();
    });

    expect(fetchProductsMock).toHaveBeenNthCalledWith(2, expect.objectContaining({ nome: "dior", ordenacao: "dataCadastro,desc", page: 0 }));
    expect(result.current.products[0].nome).toBe("Dior Homme");

    await act(async () => {
      await result.current.toggleSort("marca");
    });

    expect(fetchProductsMock).toHaveBeenNthCalledWith(3, expect.objectContaining({ nome: "dior", ordenacao: "marca,asc", page: 0 }));
  });

  it("searches remotely while typing and resets to page one without requiring submit", async () => {
    const products = Array.from({ length: 11 }, (_, index) => ({
      ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 9,
      id: index + 1, marca: "Peract", nome: `Produto ${index + 1}`, precoVenda: 100,
    }));
    fetchProductsMock.mockImplementation(async ({ nome = "", page = 0 }) => {
      const matches = products.filter(product => product.nome.toLowerCase().includes(nome.toLowerCase()));
      return productPage(matches.slice(page * 10, page * 10 + 10), page, matches.length);
    });
    fetchProductCategoriesMock.mockResolvedValue([]);

    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => { result.current.setCurrentPage(2); });
    await waitFor(() => expect(result.current.paginatedProducts[0].id).toBe(11));

    act(() => result.current.setSearch(" produto 1 "));

    await waitFor(() => expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ nome: "produto 1", page: 0 })));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.currentPage).toBe(1);
    expect(result.current.paginatedProducts.map(product => product.id)).toEqual([1, 10, 11]);
  });

  it("creates, updates and deletes products through the facade", async () => {
    fetchProductsMock.mockResolvedValue(productPage([{ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 9, id: 1, marca: "Chanel", nome: "Chance", precoVenda: 180 }]));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Perfumes" }]);
    createProductMock.mockResolvedValue({ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 7, id: 2, marca: "Dior", nome: "Sauvage", precoVenda: 150 });
    updateProductMock.mockResolvedValue({ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 5, id: 2, marca: "Dior", nome: "Sauvage Elixir", precoVenda: 180 });
    removeProductMock.mockResolvedValue(2);

    const { result } = renderHook(() => useProductsFacade());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    act(() => {
      result.current.openCreateForm();
    });

    await act(async () => {
      await result.current.submitProduct({ categoriaId: "1", estoqueAtual: "7", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage", precoCompra: "", precoVenda: "150", volume: "" });
    });

    act(() => {
      result.current.openEditForm({ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 7, id: 2, marca: "Dior", nome: "Sauvage", precoVenda: 150 });
    });

    await act(async () => {
      await result.current.submitProduct({ categoriaId: "1", estoqueAtual: "5", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage Elixir", precoCompra: "", precoVenda: "180", volume: "" });
    });

    act(() => {
      result.current.openDeleteConfirm({ id: 2, nome: "Sauvage Elixir", categoriaNome: "Perfumes" });
    });

    await act(async () => {
      await result.current.confirmDelete();
    });

    expect(result.current.products).toHaveLength(1);
    expect(createProductMock).toHaveBeenCalled();
    expect(updateProductMock).toHaveBeenCalled();
    expect(removeProductMock).toHaveBeenCalledWith({ id: 2, nome: "Sauvage Elixir", categoriaNome: "Perfumes" });
    expect(fetchProductsMock).toHaveBeenCalledTimes(4);
    expect(actionToast.success).toHaveBeenNthCalledWith(1, "Perfume cadastrado com sucesso!", "Verifique-o na lista de perfumes.");
    expect(actionToast.success).toHaveBeenNthCalledWith(2, "Perfume atualizado com sucesso!", "Verifique-o na lista de perfumes.");
    expect(actionToast.success).toHaveBeenNthCalledWith(3, "Perfume excluído com sucesso!", "A lista de perfumes foi atualizada.");
    expect(actionToast.error).not.toHaveBeenCalled();
  });

  it("shows the newest product first and returns to page one after creating one", async () => {
    fetchProductsMock.mockResolvedValue(productPage([], 0, 23));
    fetchProductCategoriesMock.mockResolvedValue([{ id: 1, nome: "Perfumes" }]);
    createProductMock.mockResolvedValue({ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 7, id: 99, marca: "Dior", nome: "Novo", precoVenda: 150 });
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.sortField).toBe("dataCadastro");
    expect(result.current.sortAscending).toBe(false);

    await act(async () => { result.current.toggleSort("marca"); });
    await act(async () => { result.current.setCurrentPage(2); });
    act(() => result.current.openCreateForm());
    await act(async () => {
      await result.current.submitProduct({ categoriaId: "1", estoqueAtual: "7", hasVolume: false, marca: "Dior", medida: "ML", nome: "Novo", precoCompra: "", precoVenda: "150", volume: "" });
    });

    await waitFor(() => expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ ordenacao: "dataCadastro,desc", page: 0 })));
    expect(result.current.currentPage).toBe(1);
  });

  it("loads 23 products across pages of 10, 10 and 3 and resets sorting to page one", async () => {
    const products = Array.from({ length: 23 }, (_, index) => ({
      ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: index,
      id: index + 1, marca: "Peract", nome: `Produto ${index + 1}`, precoVenda: 100,
    }));
    fetchProductsMock.mockImplementation(async ({ page = 0 }) => productPage(products.slice(page * 10, page * 10 + 10), page, 23));
    fetchProductCategoriesMock.mockResolvedValue([]);
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.filteredProductsCount).toBe(23);
    expect(result.current.totalPages).toBe(3);
    expect(result.current.paginatedProducts).toHaveLength(10);
    await act(async () => { result.current.setCurrentPage(2); });
    expect(result.current.paginatedProducts[0].id).toBe(11);
    await act(async () => { result.current.setCurrentPage(3); });
    expect(result.current.paginatedProducts).toHaveLength(3);
    expect(result.current.paginatedProducts[0].id).toBe(21);
    await act(async () => { result.current.toggleSort("margem"); });
    expect(result.current.currentPage).toBe(1);
    expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ page: 0, ordenacao: "margem,asc" }));
    await act(async () => { result.current.toggleSort("margem"); });
    expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ ordenacao: "margem,desc" }));
  });

  it("returns to the previous page when the last product is deleted", async () => {
    const product = { ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 2, id: 11, marca: "", nome: "Teste", precoVenda: 10 };
    fetchProductsMock.mockResolvedValue(productPage([product], 0, 11));
    fetchProductCategoriesMock.mockResolvedValue([]);
    removeProductMock.mockResolvedValue(11);
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    fetchProductsMock.mockResolvedValueOnce(productPage([product], 1, 11));
    await act(async () => { result.current.setCurrentPage(2); });
    act(() => result.current.openDeleteConfirm({ id: 11, nome: "Teste", categoriaNome: "Perfumes" }));
    fetchProductsMock.mockResolvedValueOnce(productPage([], 1, 10)).mockResolvedValueOnce(productPage([product], 0, 10));
    await act(async () => { await result.current.confirmDelete(); });
    await waitFor(() => expect(result.current.currentPage).toBe(1));
    expect(result.current.filteredProductsCount).toBe(10);
    expect(result.current.deleteTarget).toBeNull();
  });

  it("surfaces loading and submit errors", async () => {
    fetchProductsMock.mockRejectedValue(new Error("offline"));
    fetchProductCategoriesMock.mockResolvedValue([]);
    createProductMock.mockRejectedValue(new Error("save failed"));

    const { result } = renderHook(() => useProductsFacade());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBe("Não foi possível carregar os perfumes.");
    expect(actionToast.error).not.toHaveBeenCalled();

    act(() => {
      result.current.openCreateForm();
    });

    await act(async () => {
      await expect(result.current.submitProduct({ categoriaId: "1", estoqueAtual: "2", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage", precoCompra: "", precoVenda: "150", volume: "" })).rejects.toThrow("PRODUCTS_SUBMIT_FAILED");
    });

    await waitFor(() => {
      expect(result.current.error).toBe("Não foi possível salvar o perfume.");
    });
    expect(actionToast.error).toHaveBeenCalledExactlyOnceWith("Falha ao cadastrar");
    expect(actionToast.success).not.toHaveBeenCalled();
  });

  it("Given an edit, when saving fails, then reports Falha ao atualizar and preserves the form", async () => {
    fetchProductsMock.mockResolvedValue(productPage([]));
    fetchProductCategoriesMock.mockResolvedValue([]);
    updateProductMock.mockRejectedValue(new Error("update failed"));
    const product = { ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 2, id: 1, marca: "Dior", nome: "Sauvage", precoVenda: 150 };
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.openEditForm(product));

    await act(async () => {
      await expect(result.current.submitProduct({ categoriaId: "1", estoqueAtual: "2", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage", precoCompra: "", precoVenda: "150", volume: "" })).rejects.toThrow("PRODUCTS_SUBMIT_FAILED");
    });

    expect(result.current.isFormOpen).toBe(true);
    expect(result.current.formTarget).toEqual(product);
    expect(actionToast.error).toHaveBeenCalledExactlyOnceWith("Falha ao atualizar");
    expect(actionToast.success).not.toHaveBeenCalled();
  });

  it("Given a successful mutation, when refresh fails, then reports success only", async () => {
    fetchProductsMock.mockResolvedValueOnce(productPage([])).mockRejectedValue(new Error("refresh failed"));
    fetchProductCategoriesMock.mockResolvedValue([]);
    createProductMock.mockResolvedValue({ id: 2 });
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => {
      await result.current.submitProduct({ categoriaId: "1", estoqueAtual: "2", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage", precoCompra: "", precoVenda: "150", volume: "" });
    });
    expect(actionToast.success).toHaveBeenCalledExactlyOnceWith("Perfume cadastrado com sucesso!", "Verifique-o na lista de perfumes.");
    expect(actionToast.error).not.toHaveBeenCalled();
    expect(result.current.error).toBe("Não foi possível carregar os perfumes.");
  });

  it("Given a rejected delete, then preserves the target and emits one error", async () => {
    fetchProductsMock.mockResolvedValue(productPage([]));
    fetchProductCategoriesMock.mockResolvedValue([]);
    removeProductMock.mockRejectedValue(new Error("delete failed"));
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    act(() => result.current.openDeleteConfirm({ id: 1, nome: "Chance", categoriaNome: "Floral" }));
    await act(async () => { await result.current.confirmDelete(); });
    expect(result.current.deleteTarget).not.toBeNull();
    expect(actionToast.error).toHaveBeenCalledExactlyOnceWith("Não foi possível excluir o perfume.");
    expect(actionToast.success).not.toHaveBeenCalled();
  });

  it("ignores stale responses after changing filters and keeps empty results on page one", async () => {
    fetchProductsMock.mockResolvedValue(productPage([], 0, 23));
    fetchProductCategoriesMock.mockResolvedValue([]);
    const { result } = renderHook(() => useProductsFacade());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    let resolveOldPage!: (value: ReturnType<typeof productPage>) => void;
    fetchProductsMock.mockImplementationOnce(() => new Promise((resolve) => { resolveOldPage = resolve; }));
    await act(async () => { result.current.setCurrentPage(2); });
    fetchProductsMock.mockResolvedValueOnce(productPage([]));
    await act(async () => { result.current.setStatusFilter("esgotado"); });
    expect(fetchProductsMock).toHaveBeenLastCalledWith(expect.objectContaining({ estoqueMax: 0, page: 0 }));
    await act(async () => { resolveOldPage(productPage([], 1, 23)); });
    expect(result.current.currentPage).toBe(1);
    expect(result.current.totalPages).toBe(1);
    expect(result.current.filteredProductsCount).toBe(0);
  });
});