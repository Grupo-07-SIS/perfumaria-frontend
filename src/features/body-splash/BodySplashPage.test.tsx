import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  createBodySplashMock,
  createBodySplashStockItemMock,
  fetchBodySplashCategoriesMock,
  fetchBodySplashCatalogMock,
  removeBodySplashMock,
  removeBodySplashStockItemMock,
  useAppMock,
  updateBodySplashMock,
  updateBodySplashStockItemMock,
} = vi.hoisted(() => ({
  createBodySplashMock: vi.fn(),
  createBodySplashStockItemMock: vi.fn(),
  fetchBodySplashCategoriesMock: vi.fn(),
  fetchBodySplashCatalogMock: vi.fn(),
  removeBodySplashMock: vi.fn(),
  removeBodySplashStockItemMock: vi.fn(),
  useAppMock: vi.fn(),
  updateBodySplashMock: vi.fn(),
  updateBodySplashStockItemMock: vi.fn(),
}));

vi.mock("../../core/store/AppContext", () => ({ useApp: useAppMock }));

vi.mock("./services/body-splash.service", async importOriginal => ({
  ...await importOriginal<typeof import("./services/body-splash.service")>(),
  createBodySplash: createBodySplashMock,
  createBodySplashStockItem: createBodySplashStockItemMock,
  fetchBodySplashCategories: fetchBodySplashCategoriesMock,
  fetchBodySplashCatalog: fetchBodySplashCatalogMock,
  removeBodySplash: removeBodySplashMock,
  removeBodySplashStockItem: removeBodySplashStockItemMock,
  updateBodySplash: updateBodySplashMock,
  updateBodySplashStockItem: updateBodySplashStockItemMock,
}));

import { BodySplashPage } from "./BodySplashPage";
import type { BodySplashItem, BodySplashModalFormValues } from "./models/body-splash.models";

const initialItems: BodySplashItem[] = [{
  id: 1,
  produtoId: 1,
  produto: "Lavanda & Ylang",
  preco10ml: 8,
  preco15ml: 11,
  preco20ml: 14,
  preco25ml: 17,
  preco30ml: 20,
}, {
  id: 2,
  produtoId: 2,
  produto: "Rosa & Baunilha",
  preco10ml: 8,
  preco15ml: 11,
  preco20ml: 14,
  preco25ml: 17,
  preco30ml: 20,
}, {
  id: 3,
  produtoId: 3,
  produto: "Flor de Laranjeira",
  preco10ml: 9,
  preco15ml: 12,
  preco20ml: 15,
  preco25ml: 18,
  preco30ml: 22,
}];

const productOptions = [
  { id: 1, nome: "Lavanda & Ylang" },
  { id: 2, nome: "Rosa & Baunilha" },
  { id: 3, nome: "Flor de Laranjeira" },
  { id: 4, nome: "Coco & Baunilha" },
];

function itemFromForm(id: number, values: BodySplashModalFormValues): BodySplashItem {
  const produtoId = Number(values.produtoId);
  return {
    id,
    produtoId,
    produto: productOptions.find(option => option.id === produtoId)?.nome ?? "",
    preco10ml: Number(values.precos.preco10ml),
    preco15ml: Number(values.precos.preco15ml),
    preco20ml: Number(values.precos.preco20ml),
    preco25ml: Number(values.precos.preco25ml),
    preco30ml: Number(values.precos.preco30ml),
  };
}

async function renderLoadedPage() {
  render(<BodySplashPage />);
  await within(await screen.findByRole("table", { name: "Body Splash fracionados" })).findByRole("cell", { name: "Lavanda & Ylang" });
}

function fractionTable() {
  return screen.getByRole("table", { name: "Body Splash fracionados" });
}

function productRow(name: string) {
  return within(fractionTable()).getByRole("row", { name: new RegExp(name) });
}

describe("BodySplash: caracterizacao do catalogo", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    useAppMock.mockReturnValue({ currentUser: { cargo: "Administrador" } });
    fetchBodySplashCatalogMock.mockResolvedValue({
      page: {
        content: initialItems.map(item => ({ ...item })),
        number: 0,
        totalElements: initialItems.length,
        totalPages: 1,
      },
      productOptions,
    });

    fetchBodySplashCategoriesMock.mockResolvedValue([{ id: 1, nome: "Amadeirados" }]);
    createBodySplashStockItemMock.mockResolvedValue({ id: 9, nome: "Body Splash independente" });
    createBodySplashMock.mockImplementation(async (values: BodySplashModalFormValues) => itemFromForm(4, values));
    updateBodySplashMock.mockImplementation(async (item: BodySplashItem, values: BodySplashModalFormValues) => itemFromForm(item.id, values));
    removeBodySplashMock.mockImplementation(async (item: BodySplashItem) => item.id);
  });

  it("separates the employee whole-bottle view from fractionated prices", async () => {
    useAppMock.mockReturnValue({ currentUser: { cargo: "Funcionário" } });
    const view = render(<BodySplashPage display="whole" />);
    await screen.findAllByText("Lavanda & Ylang");
    expect(screen.queryByRole("table", { name: "Body Splash fracionados" })).not.toBeInTheDocument();
    expect(screen.queryByText(/preço de compra|margem/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /novo body splash|editar|excluir/i })).not.toBeInTheDocument();
    view.rerender(<BodySplashPage display="fractionated" />);
    expect(screen.getByRole("table", { name: "Body Splash fracionados" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Body Splash inteiros" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /cadastrar preços|editar|excluir/i })).not.toBeInTheDocument();
  });

  it("pagina no servidor com controles iguais no desktop e mobile", async () => {
    const records = Array.from({ length: 25 }, (_, index) => ({ ...initialItems[0], id: index + 100, produto: index === 0 ? "Lavanda & Ylang" : `Body paginado ${index + 1}` }));
    fetchBodySplashCatalogMock.mockImplementation(async ({ page = 0, size = 5, busca = "" } = {}) => {
      const filtered = records.filter(item => item.produto.toLowerCase().includes(busca.toLowerCase()));
      return { page: { content: filtered.slice(page * size, (page + 1) * size), number: page, totalElements: filtered.length, totalPages: Math.ceil(filtered.length / size) }, productOptions };
    });
    const user = userEvent.setup();
    await renderLoadedPage();
    expect(screen.getAllByText("Exibindo 1 a 5 de 25 body splash(es)")).toHaveLength(2);
    await user.click(screen.getAllByRole("button", { name: "3" })[1]);
    await waitFor(() => expect(screen.getAllByText("Exibindo 11 a 15 de 25 body splash(es)")).toHaveLength(2));
    expect(fractionTable().querySelectorAll("tbody tr")).toHaveLength(5);
    await user.type(screen.getByPlaceholderText("Buscar por nome do body splash..."), "Lavanda");
    await waitFor(() => expect(screen.getAllByText("Exibindo 1 a 1 de 1 body splash(es)")).toHaveLength(2));
  });

  it("busca sem diferenciar maiusculas e recupera os produtos apos resultado vazio", async () => {
    fetchBodySplashCatalogMock.mockImplementation(async ({ busca = "" }: { busca?: string } = {}) => {
      const content = initialItems.filter(item => item.produto.toLowerCase().includes(busca.toLowerCase()));
      return { page: { content, number: 0, totalElements: content.length, totalPages: 1 }, productOptions };
    });
    const user = userEvent.setup();
    await renderLoadedPage();
    const search = screen.getByPlaceholderText("Buscar por nome do body splash...");
    await user.type(search, "LAVANDA");
    await waitFor(() => expect(within(fractionTable()).queryByRole("cell", { name: "Rosa & Baunilha" })).not.toBeInTheDocument());
    expect(productRow("Lavanda & Ylang")).toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "inexistente");
    expect(await within(fractionTable()).findByText("Nenhum body splash cadastrado.")).toBeInTheDocument();
    await user.clear(search);
    await waitFor(() => expect(productRow("Flor de Laranjeira")).toBeInTheDocument());
    expect(productRow("Lavanda & Ylang")).toBeInTheDocument();
    expect(productRow("Rosa & Baunilha")).toBeInTheDocument();
  });

  it("exige produto e cinco precos positivos antes de cadastrar com valores por volume", async () => {
    const user = userEvent.setup();
    await renderLoadedPage();
    await user.click(screen.getByRole("button", { name: "Cadastrar preços" }));
    const dialog = within(screen.getByRole("dialog", { name: "Cadastrar Body Splash" }));
    const save = dialog.getByRole("button", { name: "Cadastrar Body Splash" });
    await user.click(save);
    expect(dialog.getByText("Selecione um Body Splash.")).toBeInTheDocument();
    await user.selectOptions(dialog.getByRole("combobox"), "4");
    await user.click(save);
    expect(dialog.getByText("Preencha todos os preços.")).toBeInTheDocument();
    for (const [volume, price] of [["10ml", "7.5"], ["15ml", "10"], ["20ml", "12.5"], ["25ml", "15"], ["30ml", "17.5"]]) {
      fireEvent.change(dialog.getByLabelText(`Frasco ${volume}`), { target: { value: price } });
    }
    for (const invalid of ["0", "-1"]) {
      fireEvent.change(dialog.getByLabelText("Frasco 30ml"), { target: { value: invalid } });
      await user.click(save);
      expect(dialog.getByText("Preencha todos os preços.")).toBeInTheDocument();
    }
    fireEvent.change(dialog.getByLabelText("Frasco 30ml"), { target: { value: "17.5" } });
    await user.click(save);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(productRow("Coco & Baunilha")).getAllByRole("cell").slice(0, 6).map(cell => cell.textContent)).toEqual([
      "Coco & Baunilha", "R$ 7,50", "R$ 10,00", "R$ 12,50", "R$ 15,00", "R$ 17,50",
    ]);
  });

  it("hides price creation and maintenance controls for employees", async () => {
    useAppMock.mockReturnValue({ currentUser: { cargo: "Funcionário" } });
    await renderLoadedPage();

    expect(screen.queryByRole("button", { name: "Cadastrar Body Splash" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Editar" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Excluir" })).not.toBeInTheDocument();
  });

  it("descarta uma edicao cancelada e salva apenas o preco alterado sem duplicar produto", async () => {
    const user = userEvent.setup();
    await renderLoadedPage();
    await user.click(within(productRow("Lavanda & Ylang")).getByRole("button", { name: "Editar" }));
    let dialog = within(screen.getByRole("dialog", { name: "Editar Body Splash" }));
    expect(dialog.getByRole("combobox")).toHaveValue("1");
    expect(dialog.getByLabelText("Frasco 10ml")).toHaveValue(8);
    fireEvent.change(dialog.getByLabelText("Frasco 10ml"), { target: { value: "9.5" } });
    await user.click(dialog.getByRole("button", { name: "Cancelar" }));
    expect(within(productRow("Lavanda & Ylang")).getByRole("cell", { name: "R$ 8,00" })).toBeInTheDocument();
    await user.click(within(productRow("Lavanda & Ylang")).getByRole("button", { name: "Editar" }));
    dialog = within(screen.getByRole("dialog", { name: "Editar Body Splash" }));
    fireEvent.change(dialog.getByLabelText("Frasco 10ml"), { target: { value: "9.5" } });
    await user.click(dialog.getByRole("button", { name: "Salvar alterações" }));
    expect(within(productRow("Lavanda & Ylang")).getByRole("cell", { name: "R$ 9,50" })).toBeInTheDocument();
    expect(within(productRow("Lavanda & Ylang")).getByRole("cell", { name: "R$ 20,00" })).toBeInTheDocument();
    expect(within(fractionTable()).getAllByRole("row")).toHaveLength(4);
    expect(within(productRow("Rosa & Baunilha")).getByRole("cell", { name: "R$ 8,00" })).toBeInTheDocument();
  });

  it("exige confirmacao para excluir e mantem os demais produtos", async () => {
    let records = initialItems.map(item => ({ ...item }));
    fetchBodySplashCatalogMock.mockImplementation(async () => ({
      page: { content: records, number: 0, totalElements: records.length, totalPages: 1 }, productOptions,
    }));
    removeBodySplashMock.mockImplementation(async (item: BodySplashItem) => {
      records = records.filter(record => record.id !== item.id);
      return item.id;
    });
    const user = userEvent.setup();
    await renderLoadedPage();
    await user.click(within(productRow("Rosa & Baunilha")).getByRole("button", { name: "Excluir" }));
    await user.click(within(screen.getByRole("dialog", { name: "Excluir Body Splash" })).getByRole("button", { name: "Cancelar" }));
    expect(productRow("Rosa & Baunilha")).toBeInTheDocument();
    await user.click(within(productRow("Rosa & Baunilha")).getByRole("button", { name: "Excluir" }));
    await user.click(within(screen.getByRole("dialog", { name: "Excluir Body Splash" })).getByRole("button", { name: "Excluir" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(fractionTable()).queryByRole("cell", { name: "Rosa & Baunilha" })).not.toBeInTheDocument();
    expect(productRow("Lavanda & Ylang")).toBeInTheDocument();
    expect(productRow("Flor de Laranjeira")).toBeInTheDocument();
  });

  it("pagina os frascos inteiros a cada 5 registros e volta ao inicio ao buscar", async () => {
    const wholeItems = Array.from({ length: 7 }, (_, index) => ({ id: 200 + index, nome: `Inteiro ${index + 1}`, precoVenda: 50, estoqueAtual: 1 }));
    fetchBodySplashCatalogMock.mockResolvedValue({
      page: { content: initialItems.map(item => ({ ...item })), number: 0, totalElements: initialItems.length, totalPages: 1 },
      productOptions: wholeItems,
    });
    const user = userEvent.setup();
    await renderLoadedPage();
    const region = within(screen.getByRole("region", { name: "Body Splash inteiros" }));
    const wholeTable = () => within(region.getByRole("table"));

    expect(region.getAllByText("Exibindo 1 a 5 de 7 frasco(s) inteiro(s)")).toHaveLength(2);
    expect(wholeTable().getByText("Inteiro 5")).toBeInTheDocument();
    expect(wholeTable().queryByText("Inteiro 6")).not.toBeInTheDocument();

    await user.click(region.getAllByRole("button", { name: "2" })[0]);
    expect(region.getAllByText("Exibindo 6 a 7 de 7 frasco(s) inteiro(s)")).toHaveLength(2);
    expect(wholeTable().getByText("Inteiro 7")).toBeInTheDocument();
    expect(wholeTable().queryByText("Inteiro 1")).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Buscar por nome do body splash..."), "Inteiro");
    await waitFor(() => expect(region.getAllByText("Exibindo 1 a 5 de 7 frasco(s) inteiro(s)")).toHaveLength(2));
  });

  it("lista Body Splash inteiro sem precos por frasco e permite editar e excluir", async () => {
    const wholeOnly = { id: 9, nome: "Coco Inteiro", categoriaId: 1, categoriaNome: "Amadeirados", estoqueAtual: 5, precoVenda: 89.9 };
    fetchBodySplashCatalogMock.mockResolvedValue({
      page: { content: initialItems.map(item => ({ ...item })), number: 0, totalElements: initialItems.length, totalPages: 1 },
      productOptions: [...productOptions, wholeOnly],
    });
    updateBodySplashStockItemMock.mockResolvedValue({ ...wholeOnly, nome: "Coco Inteiro 200ml" });
    removeBodySplashStockItemMock.mockResolvedValue(9);
    const user = userEvent.setup();
    await renderLoadedPage();

    const wholeTable = within(within(screen.getByRole("region", { name: "Body Splash inteiros" })).getByRole("table"));
    expect(wholeTable.getByText("Coco Inteiro")).toBeInTheDocument();
    expect(wholeTable.getByText("Amadeirados")).toBeInTheDocument();
    expect(within(fractionTable()).queryByText("Coco Inteiro")).not.toBeInTheDocument();

    await user.click(wholeTable.getByRole("button", { name: "Editar Body Splash inteiro Coco Inteiro" }));
    const dialog = within(screen.getByRole("dialog", { name: "Editar Body Splash inteiro" }));
    expect(dialog.getByLabelText("Nome")).toHaveValue("Coco Inteiro");
    await user.clear(dialog.getByLabelText("Nome"));
    await user.type(dialog.getByLabelText("Nome"), "Coco Inteiro 200ml");
    await user.click(dialog.getByRole("button", { name: "Salvar alterações" }));
    expect(updateBodySplashStockItemMock).toHaveBeenCalledWith(9, expect.objectContaining({ nome: "Coco Inteiro 200ml", categoriaId: "1", estoqueAtual: "5" }));

    await user.click(wholeTable.getByRole("button", { name: "Excluir Body Splash inteiro Coco Inteiro" }));
    await user.click(within(screen.getByRole("dialog", { name: "Excluir Body Splash inteiro" })).getByRole("button", { name: "Excluir" }));
    expect(removeBodySplashStockItemMock).toHaveBeenCalledWith(expect.objectContaining({ id: 9 }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });
});