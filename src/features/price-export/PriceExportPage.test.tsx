import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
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
    const list = screen.getByRole("list", { name: "Ordem dos produtos selecionados" });
    fireEvent.keyDown(within(list).getByRole("button", { name: /Reorganizar Rosa/ }), { key: "ArrowUp" });
    expect(screen.getAllByRole("status")[0]).toHaveTextContent("Rosa movido para a posição 1 de 2.");
    fireEvent.keyDown(within(list).getByRole("button", { name: /Reorganizar Rosa/ }), { key: "ArrowDown" });
    fireEvent.keyDown(within(list).getByRole("button", { name: /Reorganizar Rosa/ }), { key: "ArrowUp" });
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

  it("reordena por arraste e preserva a ordem na prévia e nas exportações", async () => {
    class TestPointerEvent extends MouseEvent {
      pointerId = 1;
      isPrimary = true;
    }
    vi.stubGlobal("PointerEvent", TestPointerEvent);
    const elementFromPoint = vi.fn();
    const originalElementFromPoint = document.elementFromPoint;
    document.elementFromPoint = elementFromPoint;
    try {
      get.mockImplementation(async (path: string) => ({
        data: {
          number: 0, totalPages: 1, totalElements: path === "/decants" ? 2 : 1,
          content: path === "/decants"
            ? [
              { id: 1, perfumeNome: "Aroma", preco2ml: 1, preco3ml: 2, preco5ml: 3, preco10ml: 4 },
              { id: 2, perfumeNome: "Brisa", preco2ml: 1, preco3ml: 2, preco5ml: 3, preco10ml: 4 },
            ]
            : [{ id: 1, produtoNome: "Rosa", preco10ml: 10, preco15ml: 15, preco20ml: 20, preco25ml: 25, preco30ml: 30 }],
        },
      }));
      render(<PriceExportPage />);
      await screen.findByRole("checkbox", { name: /Aroma/ });
      for (const name of ["Aroma", "Brisa", "Rosa"]) fireEvent.click(screen.getByRole("checkbox", { name: new RegExp(name) }));

      const list = screen.getByRole("list", { name: "Ordem dos produtos selecionados" });
      const handle = within(list).getByRole("button", { name: /Reorganizar Aroma/ });
      handle.setPointerCapture = vi.fn();
      const row = within(list).getByRole("button", { name: /Reorganizar Rosa/ }).closest("li");
      elementFromPoint.mockReturnValue(row);
      fireEvent.pointerDown(handle, { button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerMove(handle, { clientX: 10, clientY: 100 });
      expect(row).toHaveClass("ring-inset");
      fireEvent.pointerCancel(handle);
      expect(row).not.toHaveClass("ring-inset");
      expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Aroma");
      elementFromPoint.mockReturnValue(null);
      fireEvent.pointerDown(handle, { button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerUp(handle, { clientX: 500, clientY: 500 });
      expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Aroma");
      elementFromPoint.mockReturnValue(row);
      fireEvent.pointerDown(handle, { button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerMove(handle, { clientX: 10, clientY: 100 });
      fireEvent.pointerUp(handle, { clientX: 10, clientY: 100 });
      expect(within(list).getAllByRole("listitem").map(item => item.textContent)).toEqual([
        expect.stringContaining("Brisa"), expect.stringContaining("Rosa"), expect.stringContaining("Aroma"),
      ]);
      const perfumeTable = screen.getByRole("heading", { name: "Perfumes" }).closest("section")!;
      expect(within(perfumeTable).getAllByRole("row").slice(1).map(rowItem => within(rowItem).getAllByRole("cell")[0].textContent)).toEqual(["Brisa", "Aroma"]);
      fireEvent.click(screen.getByRole("button", { name: "Exportar Excel" }));
      await waitFor(() => expect(downloadExcel).toHaveBeenCalledOnce());
      expect(downloadExcel.mock.calls[0][0][0].items.map((item: { name: string }) => item.name)).toEqual(["Brisa", "Aroma"]);

      const previewHandle = within(perfumeTable).getByRole("button", { name: /Reorganizar Aroma na prévia/ });
      previewHandle.setPointerCapture = vi.fn();
      const brisaRow = within(perfumeTable).getByRole("button", { name: /Reorganizar Brisa na prévia/ }).closest("tr");
      const otherTableRow = screen.getByRole("heading", { name: "Body Splash" }).closest("section")!.querySelector("tbody tr");
      elementFromPoint.mockReturnValue(otherTableRow);
      fireEvent.pointerDown(previewHandle, { button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerUp(previewHandle, { clientX: 10, clientY: 100 });
      expect(within(list).getAllByRole("listitem")[0]).toHaveTextContent("Brisa");
      elementFromPoint.mockReturnValue(brisaRow);
      fireEvent.pointerDown(previewHandle, { button: 0, clientX: 10, clientY: 10 });
      fireEvent.pointerMove(previewHandle, { clientX: 10, clientY: 100 });
      expect(brisaRow).toHaveClass("bg-rose-100");
      fireEvent.pointerUp(previewHandle, { clientX: 10, clientY: 100 });
      expect(within(list).getAllByRole("listitem").map(item => item.textContent)).toEqual([
        expect.stringContaining("Aroma"), expect.stringContaining("Brisa"), expect.stringContaining("Rosa"),
      ]);
      expect(within(perfumeTable).getAllByRole("row").slice(1).map(rowItem => within(rowItem).getAllByRole("cell")[0].textContent)).toEqual(["Aroma", "Brisa"]);

      fireEvent.change(screen.getByLabelText("Organização das tabelas"), { target: { value: "combined" } });
      const combinedTable = screen.getByRole("table");
      fireEvent.keyDown(within(combinedTable).getByRole("button", { name: /Reorganizar Rosa na prévia/ }), { key: "ArrowUp" });
      expect(within(list).getAllByRole("listitem").map(item => item.textContent)).toEqual([
        expect.stringContaining("Aroma"), expect.stringContaining("Rosa"), expect.stringContaining("Brisa"),
      ]);
      fireEvent.click(screen.getByRole("button", { name: "Exportar PDF" }));
      await waitFor(() => expect(downloadPdf).toHaveBeenCalledOnce());
      expect(downloadPdf.mock.calls[0][0][0].items.map((item: { name: string }) => item.name)).toEqual(["Aroma", "Rosa", "Brisa"]);
      expect(screen.queryByRole("button", { name: /Subir|Descer/ })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Remover Aroma" }).querySelector("svg")).toHaveClass("text-red-600");
      fireEvent.click(screen.getByRole("button", { name: "Remover Aroma" }));
      expect(screen.getByRole("checkbox", { name: /Aroma/ })).not.toBeChecked();
      expect(within(list).queryByRole("button", { name: /Reorganizar Aroma/ })).not.toBeInTheDocument();
    } finally {
      document.elementFromPoint = originalElementFromPoint;
      vi.unstubAllGlobals();
    }
  });

  it("rola o conteúdo interno ao arrastar pela prévia perto da borda", async () => {
    class TestPointerEvent extends MouseEvent {
      pointerId = 1;
      isPrimary = true;
    }
    vi.stubGlobal("PointerEvent", TestPointerEvent);
    const originalElementFromPoint = document.elementFromPoint;
    document.elementFromPoint = vi.fn().mockReturnValue(null);
    const animationFrame = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
    try {
      render(<main style={{ overflowY: "auto" }}><PriceExportPage /></main>);
      fireEvent.click(await screen.findByRole("checkbox", { name: /Aroma/ }));
      const main = screen.getByRole("main");
      Object.defineProperty(main, "clientHeight", { configurable: true, value: 100 });
      Object.defineProperty(main, "scrollHeight", { configurable: true, value: 400 });
      vi.spyOn(main, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 500, 100));
      const handle = screen.getByRole("button", { name: /Reorganizar Aroma na prévia/ });
      handle.setPointerCapture = vi.fn();
      fireEvent.pointerDown(handle, { button: 0, clientX: 50, clientY: 90 });
      act(() => animationFrame.mock.calls[0][0](0));
      expect(main.scrollTop).toBe(8);
      fireEvent.pointerCancel(handle);
    } finally {
      animationFrame.mockRestore();
      document.elementFromPoint = originalElementFromPoint;
      vi.unstubAllGlobals();
    }
  });

  it("informa falha de carregamento sem apresentar uma lista incompleta", async () => {
    get.mockRejectedValue(new Error("offline"));
    render(<PriceExportPage />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Não foi possível carregar");
    expect(screen.queryByRole("button", { name: "Exportar PDF" })).not.toBeInTheDocument();
  });
});
