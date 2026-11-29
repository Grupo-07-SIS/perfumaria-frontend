import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { get, downloadPdf, downloadExcel } = vi.hoisted(() => ({ get: vi.fn(), downloadPdf: vi.fn(), downloadExcel: vi.fn() }));
vi.mock("../../core/services/http-client", () => ({ apiClient: { get } }));
vi.mock("./services/price-export-pdf", () => ({ downloadPricePdf: downloadPdf }));
vi.mock("./services/price-export-excel", () => ({ downloadPriceExcel: downloadExcel }));

import { PriceExportPage } from "./PriceExportPage";

describe("tela de exportação de preços", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    get.mockImplementation(async (path: string) => ({
      data: {
        number: 0,
        totalPages: 1,
        totalElements: 1,
        content: path === "/decants"
          ? [{ id: 1, perfumeNome: "Aroma", preco2ml: 0, preco3ml: 12, preco5ml: 18, preco10ml: 30 }]
          : [{ id: 1, produtoNome: "Rosa", preco10ml: 10, preco15ml: 15, preco20ml: 20, preco25ml: 25, preco30ml: 30 }],
      },
    }));
    downloadPdf.mockResolvedValue(undefined);
    downloadExcel.mockResolvedValue(undefined);
  });

  it("seleciona preços existentes, reorganiza e exporta a tabela combinada", async () => {
    render(<PriceExportPage />);
    expect(await screen.findByText("Aroma")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Exportar PDF" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: /Aroma/ }));
    fireEvent.click(screen.getByRole("checkbox", { name: /Rosa/ }));
    fireEvent.click(screen.getByRole("button", { name: "Subir Rosa" }));
    fireEvent.change(screen.getByLabelText("Organização das tabelas"), { target: { value: "combined" } });
    const table = screen.getByRole("table");
    const rows = within(table).getAllByRole("row");
    expect(within(rows[0]).getAllByRole("columnheader").map(cell => cell.textContent)).toEqual(["Produto", "2 ml", "3 ml", "5 ml", "10 ml", "15 ml", "20 ml", "25 ml", "30 ml"]);
    expect(within(rows[1]).getAllByRole("cell")[0]).toHaveTextContent("Rosa");
    expect(within(rows[2]).getAllByRole("cell")[1]).toHaveTextContent("R$ 0,00");
    fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
    await waitFor(() => expect(downloadPdf).toHaveBeenCalledOnce());
    expect(downloadPdf.mock.calls[0][0][0].items.map((item: { name: string }) => item.name)).toEqual(["Rosa", "Aroma"]);
  });

  it("informa falha de carregamento sem apresentar uma lista incompleta", async () => {
    get.mockRejectedValue(new Error("offline"));
    render(<PriceExportPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar");
    expect(screen.queryByRole("button", { name: "Exportar PDF" })).not.toBeInTheDocument();
  });
});
