export interface CatalogItem {
  id: number;
  nome: string;
  nomeExibicao?: string;
  categoriaNome?: string;
  tipoProduto?: "PERFUME" | "BODY_SPLASH";
  produtoBaseId?: number;
  volumeMl?: number;
  apresentacao?: string;
  volumetria?: string;
  preco: number;
  tipo: "produto" | "decant" | "body-splash-fracionado";
  estoqueAtual?: number;
}
export interface CartItem {
  catalogItem: CatalogItem;
  quantidade: number;
}
export interface SaleItemGroup {
  key: string;
  nome: string;
  categoria: string;
  items: CatalogItem[];
}
export interface NovoClienteModalFormValues {
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
}
export interface SaleCustomer extends Omit<NovoClienteModalFormValues, "cpf"> {
  id: number;
}
export interface SalesFormValues {
  pagamento: string;
  isOnline: boolean;
  canalOnline: "whatsapp" | "site" | null;
  frete: string;
  tipoDesconto: "percentual" | "valor";
  desconto: string;
}
export interface SaleReview {
  cart: CartItem[];
  customer: SaleCustomer;
  form: SalesFormValues;
}
