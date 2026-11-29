export type PriceProductType = "perfume" | "body-splash";
export type PriceExportLayout = "combined" | "separate";

export interface PriceExportItem {
  key: string;
  name: string;
  type: PriceProductType;
  prices: Record<number, number>;
}

export interface PriceExportTable {
  title: string;
  volumes: number[];
  items: PriceExportItem[];
}
