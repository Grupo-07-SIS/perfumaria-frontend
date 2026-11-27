export interface BodySplashResponseDto {
  id: number;
  produtoNome: string;
  preco10ml: number;
  preco15ml: number;
  preco20ml: number;
  preco25ml: number;
  preco30ml: number;
}

export interface BodySplashPageDto {
  content: BodySplashResponseDto[];
  number: number;
  totalElements: number;
  totalPages: number;
}

export interface BodySplashProductDto {
  id: number;
  nome: string;
  categoriaNome?: string;
  estoqueAtual?: number;
  fkCategoria?: number;
  marca?: string | null;
  precoVenda?: number;
  volume?: number | null;
}

export interface BodySplashProductPageDto {
  content: BodySplashProductDto[];
}