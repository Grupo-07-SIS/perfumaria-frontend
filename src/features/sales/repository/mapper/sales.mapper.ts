import type { CartItem, CatalogItem, SaleCustomer, SalesFormValues } from "../../models/sales.models";
import type { SaleCustomerDto, SaleProductDto, SaleRequestDto } from "../dto/sales.dto";

export function toSaleProduct(dto: SaleProductDto, baseProduct?: CatalogItem): CatalogItem {
  const isFraction = dto.produtoBaseId != null && dto.volumeMl != null;
  const tipoProduto = dto.tipoProduto ?? baseProduct?.tipoProduto;
  const tipo: CatalogItem["tipo"] = !isFraction ? "produto"
    : tipoProduto === "BODY_SPLASH" ? "body-splash-fracionado" : "decant";
  const volume = isFraction ? dto.volumeMl : dto.volume;
  const categoriaNome = dto.categoriaNome ?? baseProduct?.categoriaNome;
  const apresentacao = tipo !== "produto" ? "Fracionado"
    : tipoProduto === "PERFUME" ? "Perfume completo"
    : tipoProduto === "BODY_SPLASH" ? "Body Splash completo"
    : undefined;
  return {
    id: dto.id,
    nome: dto.nome,
    nomeExibicao: isFraction ? baseProduct?.nome ?? dto.nome.replace(/^(?:decant|body\s+splash)\s+/i, "").replace(/\s+\d+(?:[.,]\d+)?\s*ml$/i, "").trim() : undefined,
    categoriaNome,
    tipoProduto: tipoProduto === "PERFUME" || tipoProduto === "BODY_SPLASH" ? tipoProduto : undefined,
    produtoBaseId: dto.produtoBaseId ?? undefined,
    volumeMl: dto.volumeMl ?? undefined,
    apresentacao,
    volumetria: volume ? `${volume}ml` : undefined,
    preco: dto.precoVenda,
    estoqueAtual: tipo === "produto" ? dto.estoqueAtual ?? baseProduct?.estoqueAtual : undefined,
    tipo,
  };
}

export function toSaleCustomer(dto: SaleCustomerDto): SaleCustomer {
  return { id: dto.id, nome: dto.nome, telefone: dto.telefone ?? "", email: dto.email ?? "" };
}

export function toSaleRequest(cart: CartItem[], customer: SaleCustomer, form: SalesFormValues, discount: number, freight: number): SaleRequestDto {
  return {
    clienteId: customer.id,
    forma: form.pagamento,
    desconto: discount,
    tipoDesconto: form.tipoDesconto === "percentual" ? "PERCENTUAL" : "VALOR",
    tipoVenda: form.isOnline ? "ONLINE" : "PRESENCIAL",
    ...(form.isOnline ? { canalVendaOnline: form.canalOnline === "whatsapp" ? "WHATSAPP" as const : "SITE" as const, frete: freight } : {}),
    itens: cart.map(({ catalogItem, quantidade }) => {
      if (catalogItem.tipo === "produto") return { produtoId: catalogItem.id, quantidade };
      if (catalogItem.produtoBaseId == null || catalogItem.volumeMl == null) throw new Error("Opção fracionada sem produto ou volume.");
      return { produtoId: catalogItem.produtoBaseId, volumeMl: catalogItem.volumeMl, quantidade };
    }),
  };
}