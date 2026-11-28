import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiClientDeleteMock, apiClientGetMock, apiClientPostMock, apiClientPutMock } = vi.hoisted(() => ({
  apiClientDeleteMock: vi.fn(),
  apiClientGetMock: vi.fn(),
  apiClientPostMock: vi.fn(),
  apiClientPutMock: vi.fn(),
}));

vi.mock("../../../core/services/http-client", () => ({
  apiClient: {
    delete: apiClientDeleteMock,
    get: apiClientGetMock,
    post: apiClientPostMock,
    put: apiClientPutMock,
  },
}));

import { bodySplashRepository } from "./body-splash.repository";

const emptyPage = {
  content: [], empty: true, first: true, last: true, number: 0,
  numberOfElements: 0, size: 10, totalElements: 0, totalPages: 0,
};
const payload = {
  produtoId: 7,
  preco10ml: 8,
  preco15ml: 11,
  preco20ml: 14,
  preco25ml: 17,
  preco30ml: 20,
};

function axiosError(status: number) {
  return { isAxiosError: true, response: { status } };
}

describe("bodySplashRepository", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lists the flat Body Splash page from the exact endpoint", async () => {
    const page = {
      ...emptyPage,
      content: [{
        id: 11,
        produtoNome: "Lavanda & Ylang",
        preco10ml: 8,
        preco15ml: 11,
        preco20ml: 14,
        preco25ml: 17,
        preco30ml: 20,
      }],
    };
    apiClientGetMock.mockResolvedValue({ data: page });

    await expect(bodySplashRepository.listBodySplashes({ page: 2, size: 20 })).resolves.toEqual(page);
    expect(apiClientGetMock).toHaveBeenCalledWith("/body-splash", {
      params: { page: 2, size: 20 },
    });
  });

  it("sends search, page and size as query params", async () => {
    apiClientGetMock.mockResolvedValue({ data: emptyPage });
    const params = { busca: "Rosa", page: 1, size: 25 };

    await bodySplashRepository.listBodySplashes(params);

    expect(apiClientGetMock).toHaveBeenCalledWith("/body-splash", {
      params: { busca: "Rosa", page: 1, size: 25 },
    });
  });

  it("loads active Body Splash product options by type", async () => {
    const productPage = { ...emptyPage, content: [{ id: 7, nome: "Lavanda & Ylang" }], size: 100 };
    apiClientGetMock.mockResolvedValue({ data: productPage });

    await expect(bodySplashRepository.listProducts()).resolves.toEqual(productPage);
    expect(apiClientGetMock).toHaveBeenCalledWith("/produtos", {
      params: { page: 0, size: 100, ordenacao: "nome,asc", status: 1, tipoProduto: "BODY_SPLASH" },
    });
  });

  it("loads fragrance families and creates an independent Body Splash stock item", async () => {
    const categories = [{ id: 2, nome: "Amadeirados" }];
    const product = { id: 8, nome: "Body Splash próprio" };
    const request = {
      estoqueAtual: 6,
      fkCategoria: 2,
      nome: "Body Splash próprio",
      precoVenda: 89.9,
      tipoProduto: "BODY_SPLASH" as const,
    };
    apiClientGetMock.mockResolvedValue({ data: categories });
    apiClientPostMock.mockResolvedValue({ data: product });

    await expect(bodySplashRepository.listCategories()).resolves.toEqual(categories);
    await expect(bodySplashRepository.createProduct(request)).resolves.toEqual(product);
    expect(apiClientGetMock).toHaveBeenCalledWith("/categorias");
    expect(apiClientPostMock).toHaveBeenCalledWith("/produtos", request);
  });

  it("updates and deletes the whole Body Splash stock item through the products API", async () => {
    const request = { estoqueAtual: 3, fkCategoria: 2, nome: "Coco Inteiro", precoVenda: 79.9, tipoProduto: "BODY_SPLASH" as const };
    apiClientPutMock.mockResolvedValue({ data: { id: 9, nome: "Coco Inteiro" } });
    apiClientDeleteMock.mockResolvedValue({ data: undefined });

    await expect(bodySplashRepository.updateProduct(9, request)).resolves.toEqual({ id: 9, nome: "Coco Inteiro" });
    await expect(bodySplashRepository.deleteProduct(9)).resolves.toBeUndefined();
    expect(apiClientPutMock).toHaveBeenCalledWith("/produtos/9", request);
    expect(apiClientDeleteMock).toHaveBeenCalledWith("/produtos/9");
  });

  it("creates, updates and deletes with the flat OpenAPI payload", async () => {
    const response = { id: 11, produtoNome: "Lavanda & Ylang", ...payload };
    const { produtoId: _omittedProdutoId, ...responseWithoutProdutoId } = response;
    apiClientPostMock.mockResolvedValue({ data: responseWithoutProdutoId });
    apiClientPutMock.mockResolvedValue({ data: responseWithoutProdutoId });
    apiClientDeleteMock.mockResolvedValue({ data: undefined });

    await expect(bodySplashRepository.createBodySplash(payload)).resolves.toEqual(responseWithoutProdutoId);
    await expect(bodySplashRepository.updateBodySplash(11, payload)).resolves.toEqual(responseWithoutProdutoId);
    await expect(bodySplashRepository.deleteBodySplash(11)).resolves.toBeUndefined();
    expect(apiClientPostMock).toHaveBeenCalledWith("/body-splash", payload);
    expect(apiClientPutMock).toHaveBeenCalledWith("/body-splash/11", payload);
    expect(apiClientDeleteMock).toHaveBeenCalledWith("/body-splash/11");
  });

  it.each([
    ["list", "BODY_SPLASH_LIST_FAILED", () => bodySplashRepository.listBodySplashes(), apiClientGetMock],
    ["products list", "BODY_SPLASH_PRODUCTS_LIST_FAILED", () => bodySplashRepository.listProducts(), apiClientGetMock],
    ["category list", "BODY_SPLASH_CATEGORIES_LIST_FAILED", () => bodySplashRepository.listCategories(), apiClientGetMock],
    ["create", "BODY_SPLASH_CREATE_FAILED", () => bodySplashRepository.createBodySplash(payload), apiClientPostMock],
    ["update", "BODY_SPLASH_UPDATE_FAILED", () => bodySplashRepository.updateBodySplash(11, payload), apiClientPutMock],
    ["delete", "BODY_SPLASH_DELETE_FAILED", () => bodySplashRepository.deleteBodySplash(11), apiClientDeleteMock],
  ])("preserves the %s error code and Axios status", async (_operation, code, request, requestMock) => {
    requestMock.mockRejectedValueOnce(axiosError(422));
    await expect(request()).rejects.toThrow(`${code}:422`);
  });
});