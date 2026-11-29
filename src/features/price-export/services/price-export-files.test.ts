import { describe, expect, it } from "vitest";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { PriceExportItem } from "../models/price-export.models";
import { createPricePdfDefinition } from "./price-export-pdf";
import { createPriceWorkbook } from "./price-export-excel";
import { makePriceExportTables } from "./price-export.service";

const items: PriceExportItem[] = [
  { key: "body-splash:2", name: "Rosa & Ylang", type: "body-splash", prices: { 10: 12.5, 15: 15 } },
  { key: "perfume:1", name: "Água", type: "perfume", prices: { 2: 0, 10: 30 } },
];

describe("arquivos de preços", () => {
  it("gera um Excel editável com preços numéricos, ordem e células vazias", async () => {
    const tables = makePriceExportTables(items, "combined");
    const workbook = await createPriceWorkbook(tables);
    const bytes = await workbook.xlsx.writeBuffer();
    const ExcelJS = await import("exceljs");
    const restored = new ExcelJS.Workbook();
    await restored.xlsx.load(bytes);
    const sheet = restored.worksheets[0];
    expect(sheet.getRow(1).values).toEqual([, "Produto", "2 ml", "10 ml", "15 ml"]);
    expect(sheet.getRow(2).values).toEqual([, "Rosa & Ylang", , 12.5, 15]);
    expect(sheet.getRow(3).values).toEqual([, "Água", 0, 30]);
    expect(sheet.getCell("B3").numFmt).toContain("R$");
  }, 20000);

  it("mantém tabelas separadas no Excel e no PDF para impressão", async () => {
    const tables = makePriceExportTables(items, "separate");
    const workbook = await createPriceWorkbook(tables);
    expect(workbook.worksheets.map(sheet => sheet.name)).toEqual(["Perfumes", "Body Splash"]);
    const document = createPricePdfDefinition(tables);
    expect(document.pageOrientation).toBe("landscape");
    if (!Array.isArray(document.content)) throw new Error("Conteúdo do PDF inválido.");
    expect(document.content).toHaveLength(2);
    expect(document.content[1]).toMatchObject({ pageBreak: "before" });
    const bytes = await new Promise<Uint8Array>(resolve =>
      pdfMake.createPdf(document, undefined, undefined, pdfFonts).getBuffer(resolve));
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
  }, 20000);
});
