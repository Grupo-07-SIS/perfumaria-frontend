import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { useAppMock } = vi.hoisted(() => ({ useAppMock: vi.fn() }));
vi.mock("../../core/store/AppContext", () => ({ useApp: useAppMock }));
vi.mock("../../features/products/ProductsPage", () => ({
  ProductsPage: ({ tipoProduto = "PERFUME" }: { tipoProduto?: string }) => <div>Inteiros: {tipoProduto}</div>,
}));
vi.mock("../../features/decants/DecantsPage", () => ({ DecantsPage: () => <div>Preços de decants</div> }));
vi.mock("../../features/body-splash/BodySplashPage", () => ({
  BodySplashPage: ({ display }: { display: string }) => <div>Body Splash: {display}</div>,
}));

import { BodySplashInventoryPage, PerfumeInventoryPage } from "./InventoryPage";

describe("inventory presentation tabs", () => {
  beforeEach(() => useAppMock.mockReturnValue({ currentUser: { cargo: "Administrador" } }));

  it("switches between whole perfumes and decants, including the legacy route", async () => {
    const user = userEvent.setup();
    const view = render(<MemoryRouter initialEntries={["/estoque/produtos"]}><PerfumeInventoryPage /></MemoryRouter>);
    expect(await screen.findByText("Inteiros: PERFUME")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Fracionados (Decants)" }));
    expect(await screen.findByText("Preços de decants")).toBeInTheDocument();
    expect(screen.queryByText("Inteiros: PERFUME")).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Frascos inteiros" }));
    expect(await screen.findByText("Inteiros: PERFUME")).toBeInTheDocument();
    view.unmount();
    render(<MemoryRouter initialEntries={["/decants"]}><PerfumeInventoryPage /></MemoryRouter>);
    expect(await screen.findByText("Preços de decants")).toBeInTheDocument();
  });

  it("does not render whole perfumes for employees on the legacy route", async () => {
    useAppMock.mockReturnValue({ currentUser: { cargo: "Funcionário" } });
    render(<MemoryRouter initialEntries={["/decants"]}><PerfumeInventoryPage /></MemoryRouter>);
    expect(await screen.findByText("Preços de decants")).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Frascos inteiros" })).not.toBeInTheDocument();
    expect(screen.queryByText("Inteiros: PERFUME")).not.toBeInTheDocument();
  });

  it("opens fractions when navigating to the legacy route from whole perfumes", async () => {
    function Navigation() {
      const navigate = useNavigate();
      return <button onClick={() => navigate("/decants")}>Abrir decants</button>;
    }
    const user = userEvent.setup();
    render(<MemoryRouter initialEntries={["/estoque/produtos"]}><Navigation /><PerfumeInventoryPage /></MemoryRouter>);
    expect(await screen.findByText("Inteiros: PERFUME")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Abrir decants" }));
    expect(await screen.findByText("Preços de decants")).toBeInTheDocument();
  });

  it.each([
    ["Administrador", "Inteiros: BODY_SPLASH"],
    ["Funcionário", "Body Splash: whole"],
  ])("separates whole and fractionated Body Splash for %s", async (cargo, wholeView) => {
    const user = userEvent.setup();
    useAppMock.mockReturnValue({ currentUser: { cargo } });
    render(<MemoryRouter><BodySplashInventoryPage /></MemoryRouter>);
    expect(await screen.findByText(wholeView)).toBeInTheDocument();
    expect(screen.queryByText("Body Splash: fractionated")).not.toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "Fracionados" }));
    expect(await screen.findByText("Body Splash: fractionated")).toBeInTheDocument();
    expect(screen.queryByText(wholeView)).not.toBeInTheDocument();
  });
});
