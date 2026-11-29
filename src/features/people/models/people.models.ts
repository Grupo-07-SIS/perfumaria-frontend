import type { CargoFuncionario, Endereco, Fornecedor } from "../../../core/store/AppContext";

export type { CargoFuncionario, Endereco, Fornecedor };
export type CepAddress = Pick<Endereco, "logradouro" | "bairro" | "cidade" | "uf">;
export interface Cliente {
  id: number;
  nome: string;
  cpf?: string | null;
  email: string;
  telefone: string;
  endereco: Endereco;
  totalPedidos: number;
  ativo?: boolean;
}
export interface Funcionario {
  id: string;
  donoOrganizacao?: boolean;
  nome: string;
  cargo: CargoFuncionario;
  email: string;
  senha?: string;
}
export type Aba = "clientes" | "fornecedores" | "funcionarios";
export type StatusFiltro = "todos" | "ativos" | "inativos";
export interface PeopleListParams {
  busca?: string;
  status?: number;
}
export interface CepLookupState {
  isLoading: boolean;
  message: string;
  retry: () => void;
}
export interface EnderecoFieldsProps {
  endereco: Endereco;
  onChange: (e: Endereco) => void;
  errors: Record<string, string>;
  onClearError: (key: string) => void;
  cepLookup?: CepLookupState;
}
export interface ClienteModalProps {
  data?: Cliente;
  onClose: () => void;
  onSave: (d: ClienteModalFormValues) => void | Promise<void>;
}
export interface FornecedorModalProps {
  data?: Fornecedor;
  onClose: () => void;
  onSave: (d: FornecedorModalFormValues) => void | Promise<void>;
}
export interface FuncionarioModalProps {
  data?: Funcionario;
  onClose: () => void;
  onSave: (d: FuncionarioSaveValues) => void | Promise<void>;
}
export interface ClienteModalFormValues {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  endereco: Endereco;
}
export interface FornecedorModalFormValues {
  razaoSocial: string;
  cnpj: string;
  email: string;
  telefone: string;
  endereco: Endereco;
}
export interface FuncionarioModalFormValues {
  nome: string;
  cargo: CargoFuncionario;
  email: string;
  senha: string;
  confirmSenha: string;
}
export type FuncionarioSaveValues = Omit<FuncionarioModalFormValues, "confirmSenha" | "senha"> & Pick<Funcionario, "senha">;
