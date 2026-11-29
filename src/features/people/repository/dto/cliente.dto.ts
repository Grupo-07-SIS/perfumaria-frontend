import type { Endereco } from "../../models/people.models";

export interface ClienteRequestDto {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: Endereco;
}

export interface ClienteResponseDto extends Omit<ClienteRequestDto, "endereco" | "cpf"> {
  cpf?: string | null;
  endereco?: Partial<Endereco> | null;
  id: number;
  status: number;
  totalPedidos: number;
}

export interface ClientePageDto {
  content: ClienteResponseDto[];
  totalPages?: number;
}