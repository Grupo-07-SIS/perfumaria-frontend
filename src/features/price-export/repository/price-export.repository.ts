import { apiClient } from "../../../core/services/http-client";

export interface PerfumePriceDto {
  id: number;
  perfumeNome: string;
  preco2ml: number;
  preco3ml: number;
  preco5ml: number;
  preco10ml: number;
}

export interface BodySplashPriceDto {
  id: number;
  produtoNome: string;
  preco10ml: number;
  preco15ml: number;
  preco20ml: number;
  preco25ml: number;
  preco30ml: number;
}

interface PageDto<T> {
  content: T[];
  number: number;
  totalPages: number;
  totalElements: number;
}

async function listAll<T extends { id: number }>(path: string): Promise<T[]> {
  const items: T[] = [];
  const ids = new Set<number>();
  let pageNumber = 0;
  let totalPages = 1;
  let totalElements = 0;
  do {
    const { data } = await apiClient.get<PageDto<T>>(path, { params: { page: pageNumber, size: 100 } });
    if (!Array.isArray(data?.content) || data.number !== pageNumber ||
        !Number.isInteger(data.totalPages) || data.totalPages < 0 ||
        !Number.isInteger(data.totalElements) || data.totalElements < 0 ||
        (pageNumber > 0 && (data.totalPages !== totalPages || data.totalElements !== totalElements))) {
      throw new Error("A paginação dos preços mudou ou retornou dados inválidos. Atualize e tente novamente.");
    }
    totalPages = data.totalPages;
    totalElements = data.totalElements;
    for (const item of data.content) {
      if (!Number.isInteger(item.id) || ids.has(item.id)) {
        throw new Error("A lista de preços mudou durante o carregamento. Atualize e tente novamente.");
      }
      ids.add(item.id);
      items.push(item);
    }
    pageNumber += 1;
  } while (pageNumber < totalPages);
  if (items.length !== totalElements) {
    throw new Error("A lista de preços mudou durante o carregamento. Atualize e tente novamente.");
  }
  return items;
}

export const priceExportRepository = {
  listPerfumePrices: () => listAll<PerfumePriceDto>("/decants"),
  listBodySplashPrices: () => listAll<BodySplashPriceDto>("/body-splash"),
};
