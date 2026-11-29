import type { PriceExportTable } from "../models/price-export.models";
import { download } from "./price-export-files";

export async function createPriceWorkbook(tables: PriceExportTable[]) {
  const ExcelJS = await import("exceljs");
  const workbook = new ExcelJS.Workbook();
  for (const table of tables) {
    const sheet = workbook.addWorksheet(table.title, {
      views: [{ state: "frozen", ySplit: 1 }],
      pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
    });
    sheet.columns = [
      { header: "Produto", width: 36 },
      ...table.volumes.map(volume => ({ header: `${volume} ml`, width: 15 })),
    ];
    const header = sheet.getRow(1);
    header.font = { bold: true };
    header.alignment = { vertical: "middle" };
    header.eachCell(cell => { cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF3F3F3" } }; });
    for (const item of table.items) {
      const row = sheet.addRow([item.name, ...table.volumes.map(volume => item.prices[volume] ?? null)]);
      row.alignment = { vertical: "middle", wrapText: true };
      for (let column = 2; column <= table.volumes.length + 1; column += 1) {
        row.getCell(column).numFmt = '"R$" #,##0.00';
      }
    }
    sheet.autoFilter = { from: "A1", to: { row: 1, column: table.volumes.length + 1 } };
  }
  return workbook;
}

export async function downloadPriceExcel(tables: PriceExportTable[]) {
  const workbook = await createPriceWorkbook(tables);
  const buffer = await workbook.xlsx.writeBuffer();
  download(new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), "precos-fracionados.xlsx");
}
