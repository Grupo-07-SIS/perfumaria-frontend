import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PriceExportItem } from "../models/price-export.models";

const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("../../../core/services/http-client", () => ({ apiClient: { get } }));
import { fetchPriceExportItems, makePriceExportTables } from "./price-export.service";

const perfume = { id: 1, perfumeNome: "Água", preco2ml: 0, preco3ml: 12, preco5ml: 18, preco10ml: 30 };
const body = { id: 1, produtoNome: "Rosa", preco10ml: 10, preco15ml: 15, preco20ml: 20, preco25ml: 25, preco30ml: 30 };

describe("exportação de preços", () => {
  beforeEach(() => { get.mockReset(); });

  it("carrega todas as páginas de cada tipo e preserva preço zero", async () => {
    get.mockImplementation(async (path: string, { params }: { params: { page: number } }) => {
      if (path === "/decants") return { data: { number: params.page, totalPages: 2, totalElements: 2, content: params.page ? [{ ...perfume, id: 2, perfumeNome: "Z" }] : [perfume] } };
      return { data: { number: 0, totalPages: 1, totalElements: 1, content: [body] } };
    });
    const items = await fetchPriceExportItems();
    expect(items.map(value => value.key)).toEqual(["perfume:1", "body-splash:1", "perfume:2"]);
    expect(items[0].prices[2]).toBe(0);
    expect(get).toHaveBeenCalledWith("/decants", { params: { page: 1, size: 100 } });
  });

  it("interrompe a exportação se a paginação ou os preços estiverem inconsistentes", async () => {
    get.mockImplementation(async (path: string, { params }: { params: { page: number } }) => ({
      data: path === "/decants" ? { number: params.page, totalPages: 2, totalElements: 2, content: [perfume] } : { number: 0, totalPages: 0, totalElements: 0, content: [] },
    }));
    await expect(fetchPriceExportItems()).rejects.toThrow("lista de preços mudou");
    get.mockImplementation(async (path: string) => ({
      data: { number: 0, totalPages: 1, totalElements: path === "/decants" ? 1 : 0, content: path === "/decants" ? [{ ...perfume, preco5ml: null }] : [] },
    }));
    await expect(fetchPriceExportItems()).rejects.toThrow("preço incompleto ou inválido");
  });

  it("rejeita uma listagem incompleta mesmo quando a quantidade de páginas não muda", async () => {
    get.mockImplementation(async (path: string) => ({
      data: path === "/decants"
        ? { number: 0, totalPages: 1, totalElements: 2, content: [perfume] }
        : { number: 0, totalPages: 0, totalElements: 0, content: [] },
    }));
    await expect(fetchPriceExportItems()).rejects.toThrow("lista de preços mudou");
  });

  it("constrói tabelas combinadas ou separadas com volumes ordenados e ordem manual", () => {
    const items: PriceExportItem[] = [
      { key: "body-splash:1", name: "Rosa", type: "body-splash" as const, prices: { 10: 10, 15: 15, 20: 20, 25: 25, 30: 30 } },
      { key: "perfume:1", name: "Água", type: "perfume" as const, prices: { 2: 0, 3: 12, 5: 18, 10: 30 } },
    ];
    const combined = makePriceExportTables(items, "combined");
    expect(combined[0].items).toEqual(items);
    expect(combined[0].volumes).toEqual([2, 3, 5, 10, 15, 20, 25, 30]);
    expect(combined[0].items[0].prices[2]).toBeUndefined();
    const separated = makePriceExportTables(items, "separate");
    expect(separated.map(table => table.title)).toEqual(["Perfumes", "Body Splash"]);
    expect(separated.map(table => table.items[0].name)).toEqual(["Água", "Rosa"]);
    expect(makePriceExportTables([], "combined")).toEqual([]);
  });
});
