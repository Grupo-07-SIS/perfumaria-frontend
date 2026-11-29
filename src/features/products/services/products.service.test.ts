import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  createProductMock,
  deleteProductMock,
  listCategoriesMock,
  listProductsMock,
  updateProductMock,
} = vi.hoisted(() => ({
  createProductMock: vi.fn(),
  deleteProductMock: vi.fn(),
  listCategoriesMock: vi.fn(),
  listProductsMock: vi.fn(),
  updateProductMock: vi.fn(),
}));

vi.mock("../repository/products.repository", () => ({
  productsRepository: {
    createProduct: createProductMock,
    deleteProduct: deleteProductMock,
    listCategories: listCategoriesMock,
    listProducts: listProductsMock,
    updateProduct: updateProductMock,
  },
}));

import {
  createProduct,
  fetchProductCategories,
  fetchProducts,
  removeProduct,
  updateProduct,
} from "./products.service";

describe("productsService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps listed products and categories", async () => {
    listProductsMock.mockResolvedValue({
      content: [{ id: 2, nome: "Libre", categoriaNome: "Amadeirados", fkCategoria: 1, estoqueAtual: 7, precoVenda: 160, status: 1 }],
      number: 1,
      totalElements: 23,
      totalPages: 3,
    });
    listCategoriesMock.mockResolvedValue([
      { id: 1, nome: "Amadeirados" },
      { id: 2, nome: "Ambarados" },
      { id: 3, nome: "Cítricos" },
      { id: 4, nome: "Florais" },
    ]);

    await expect(fetchProducts({ nome: "Libre", ordenacao: "nome,desc", page: 1 })).resolves.toEqual({
      number: 1,
      totalElements: 23,
      totalPages: 3,
      content: [
      {
        ativo: 1,
        categoriaId: 1,
        categoriaNome: "Amadeirados",
        dataCadastro: undefined,
        estoqueAtual: 7,
        id: 2,
        margem: undefined,
        marca: "",
        medida: undefined,
        nome: "Libre",
        precoCompra: undefined,
        precoVenda: 160,
        tipoProduto: "PERFUME",
        volume: undefined,
      },
    ] });
    expect(listProductsMock).toHaveBeenCalledWith({ nome: "Libre", ordenacao: "nome,desc", page: 1 });
    await expect(fetchProductCategories()).resolves.toEqual([
      { id: 1, nome: "Amadeirados" },
      { id: 2, nome: "Ambarados" },
      { id: 3, nome: "Cítricos" },
      { id: 4, nome: "Florais" },
    ]);
  });

  it("creates and updates products with parsed request payloads", async () => {
    createProductMock.mockResolvedValue({ id: 5, nome: "Sauvage", categoriaNome: "Amadeirados", fkCategoria: 1, estoqueAtual: 8, precoVenda: 150, status: 1 });
    updateProductMock.mockResolvedValue({ id: 5, nome: "Sauvage Elixir", categoriaNome: "Amadeirados", fkCategoria: 1, estoqueAtual: 4, precoVenda: 180, status: 1 });

    const created = await createProduct({ categoriaId: "1", estoqueAtual: "8", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage", precoCompra: "", precoVenda: "150", volume: "" });
    const updated = await updateProduct({ ativo: 1, categoriaId: 1, categoriaNome: "Perfumes", estoqueAtual: 8, id: 5, marca: "Dior", nome: "Sauvage", precoVenda: 150 }, { categoriaId: "1", estoqueAtual: "4", hasVolume: false, marca: "Dior", medida: "ML", nome: "Sauvage Elixir", precoCompra: "", precoVenda: "180", volume: "" });

    expect(createProductMock).toHaveBeenCalledWith({ estoqueAtual: 8, fkCategoria: 1, marca: "Dior", nome: "Sauvage", precoVenda: 150, tipoProduto: "PERFUME" });
    expect(updateProductMock).toHaveBeenCalledWith(5, { estoqueAtual: 4, fkCategoria: 1, marca: "Dior", nome: "Sauvage Elixir", precoVenda: 180, tipoProduto: "PERFUME" });
    expect(created.nome).toBe("Sauvage");
    expect(updated.nome).toBe("Sauvage Elixir");
  });

  it("removes a product and returns the deleted id", async () => {
    deleteProductMock.mockResolvedValue(undefined);

    await expect(removeProduct({ id: 9, nome: "Libre", categoriaNome: "Perfumes" })).resolves.toBe(9);
    expect(deleteProductMock).toHaveBeenCalledWith(9);
  });

  it("preserves Body Splash type and complete bottle values in create and update", async () => {
    const form = { categoriaId: "2", estoqueAtual: "7", hasVolume: true, marca: "Marca", medida: "ML" as const, nome: "Lavanda", precoCompra: "30,50", precoVenda: "80", volume: "200" };
    const target = { ativo: 1, categoriaId: 2, categoriaNome: "Floral", estoqueAtual: 7, id: 5, marca: "Marca", nome: "Lavanda", precoVenda: 80 };
    createProductMock.mockResolvedValue({ ...target, fkCategoria: 2, status: 1, tipoProduto: "BODY_SPLASH" });
    updateProductMock.mockResolvedValue({ ...target, fkCategoria: 2, status: 1, tipoProduto: "BODY_SPLASH" });

    await createProduct(form, "BODY_SPLASH");
    await updateProduct(target, form, "BODY_SPLASH");

    const payload = { estoqueAtual: 7, fkCategoria: 2, marca: "Marca", nome: "Lavanda", precoCompra: 30.5, precoVenda: 80, tipoProduto: "BODY_SPLASH", volume: 200, medida: "ML" };
    expect(createProductMock).toHaveBeenCalledWith(payload);
    expect(updateProductMock).toHaveBeenCalledWith(5, payload);
  });
});