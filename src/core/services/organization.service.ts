import { apiClient } from "./http-client";

export interface OrganizationResponseDto {
  idOrganizacao: number;
  nome: string;
  limite: number | null;
}

export function isValidStockLimit(limit: number): boolean {
  return Number.isInteger(limit) && limit >= 1 && limit <= 2147483647;
}

export function hasOrganization(id: number | null | undefined): id is number {
  return typeof id === "number" && Number.isSafeInteger(id) && id > 0;
}

export function readStockLimit(organization: OrganizationResponseDto, id: number): number | null {
  if (organization.idOrganizacao !== id || (organization.limite !== null && !isValidStockLimit(organization.limite))) {
    throw new Error("INVALID_ORGANIZATION_RESPONSE");
  }
  return organization.limite;
}

export async function getOrganization(id: number): Promise<OrganizationResponseDto> {
  if (!hasOrganization(id)) throw new Error("INVALID_ORGANIZATION");
  return (await apiClient.get<OrganizationResponseDto>(`/organizacoes/${id}`)).data;
}

export async function fetchStockLimit(id: number): Promise<number | null> {
  return readStockLimit(await getOrganization(id), id);
}
