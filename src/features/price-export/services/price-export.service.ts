import type { PriceExportItem, PriceExportLayout, PriceExportTable, PriceProductType } from "../models/price-export.models";
import { priceExportRepository } from "../repository/price-export.repository";

function item(type: PriceProductType, id: number, name: string, prices: Record<number, number>): PriceExportItem {
  if (typeof name !== "string" || !name.trim() || Object.values(prices).some(price => typeof price !== "number" || !Number.isFinite(price) || price < 0)) {
    throw new Error("Foi encontrado um cadastro de preço incompleto ou inválido. Revise as precificações antes de exportar.");
  }
  return { key: `${type}:${id}`, name, type, prices };
}

export async function fetchPriceExportItems(): Promise<PriceExportItem[]> {
  const [perfumes, bodySplashes] = await Promise.all([
    priceExportRepository.listPerfumePrices(),
    priceExportRepository.listBodySplashPrices(),
  ]);
  return [
    ...perfumes.map(price => item("perfume", price.id, price.perfumeNome, {
      2: price.preco2ml, 3: price.preco3ml, 5: price.preco5ml, 10: price.preco10ml,
    })),
    ...bodySplashes.map(price => item("body-splash", price.id, price.produtoNome, {
      10: price.preco10ml, 15: price.preco15ml, 20: price.preco20ml, 25: price.preco25ml, 30: price.preco30ml,
    })),
  ].sort((a, b) => a.name.localeCompare(b.name, "pt-BR") || a.key.localeCompare(b.key));
}

export function makePriceExportTables(items: PriceExportItem[], layout: PriceExportLayout): PriceExportTable[] {
  const makeTable = (title: string, rows: PriceExportItem[]): PriceExportTable => ({
    title,
    volumes: [...new Set(rows.flatMap(row => Object.keys(row.prices).map(Number)))].sort((a, b) => a - b),
    items: rows,
  });
  if (items.length === 0) return [];
  if (layout === "combined") return [makeTable("Perfumes e Body Splash", items)];
  return [
    makeTable("Perfumes", items.filter(item => item.type === "perfume")),
    makeTable("Body Splash", items.filter(item => item.type === "body-splash")),
  ].filter(table => table.items.length > 0);
}

export const formatPrice = (price: number) => price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
