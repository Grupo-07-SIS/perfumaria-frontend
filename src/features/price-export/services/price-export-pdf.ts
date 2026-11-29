import type { Content, TDocumentDefinitions } from "pdfmake/interfaces";
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import type { PriceExportTable } from "../models/price-export.models";
import { download } from "./price-export-files";
import { formatPrice } from "./price-export.service";

export function createPricePdfDefinition(tables: PriceExportTable[]): TDocumentDefinitions {
  const content: Content[] = tables.map((table, index) => ({
    stack: [
      { text: table.title, style: "title", margin: [0, 0, 0, 10] },
      {
        table: {
          headerRows: 1,
          widths: ["*", ...table.volumes.map(() => "auto" as const)],
          body: [
            [{ text: "Produto", bold: true }, ...table.volumes.map(volume => ({ text: `${volume} ml`, bold: true, alignment: "right" as const }))],
            ...table.items.map(item => [
              item.name,
              ...table.volumes.map(volume => ({
                text: item.prices[volume] === undefined ? "—" : formatPrice(item.prices[volume]),
                alignment: "right" as const,
              })),
            ]),
          ],
        },
        layout: "lightHorizontalLines",
      },
    ],
    ...(index > 0 ? { pageBreak: "before" as const } : {}),
  }));
  return {
    pageSize: "A4",
    pageOrientation: "landscape",
    pageMargins: [25, 25, 25, 25],
    defaultStyle: { fontSize: 10 },
    styles: { title: { fontSize: 16, bold: true } },
    content,
  };
}

export async function downloadPricePdf(tables: PriceExportTable[]) {
  const blob = await new Promise<Blob>(resolve => pdfMake.createPdf(createPricePdfDefinition(tables), undefined, undefined, pdfFonts).getBlob(resolve));
  download(blob, "precos-fracionados.pdf");
}
