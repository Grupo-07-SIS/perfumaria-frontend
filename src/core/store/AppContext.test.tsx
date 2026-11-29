import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const { restoreMock, subscribeMock, unsubscribeMock, logoutMock, fetchStockLimitMock } = vi.hoisted(() => ({
  restoreMock: vi.fn(),
  subscribeMock: vi.fn(),
  unsubscribeMock: vi.fn(),
  logoutMock: vi.fn(),
  fetchStockLimitMock: vi.fn(),
}));

vi.mock("../auth/session.service", async importOriginal => {
  const original = await importOriginal<typeof import("../auth/session.service")>();
  return { sessionService: { ...original.sessionService, restore: restoreMock, clear: vi.fn(), subscribeToClear: subscribeMock } };
});
vi.mock("../services/security-questions-status.service", () => ({
  getSecurityQuestionsStatus: vi.fn(async () => ({ quantidade: 3, completo: true })),
}));
vi.mock("../services/auth.service", () => ({ authService: { logout: logoutMock } }));
vi.mock("../services/organization.service", async importOriginal => ({
  ...await importOriginal<typeof import("../services/organization.service")>(),
  fetchStockLimit: fetchStockLimitMock,
}));
vi.mock("../logging/logger", () => ({ logger: { info: vi.fn(), warn: vi.fn() } }));

import { AppProvider, useApp } from "./AppContext";

function SessionView() {
  const { categories, currentUser, isLoggedIn, logout, stockThresholds, stockThresholdsLoading, stockThresholdsError, reloadStockThresholds, setStockThresholds, applyAuthSession } = useApp();
  return <>
    <p>{isLoggedIn ? "authenticated" : "signed-out"}</p>
    <p>{currentUser?.nome ?? "no-user"}</p>
    <p>{categories.map(category => category.nome).join(", ")}</p>
    <button onClick={() => void logout()}>Logout</button>
    <p>{stockThresholdsLoading ? "stock-loading" : stockThresholdsError || `stock-limit:${stockThresholds.critico}`}</p>
    <button onClick={reloadStockThresholds}>Retry stock</button>
    <button onClick={() => setStockThresholds({ critico: 12 })}>Saved limit</button>
    <button onClick={() => applyAuthSession({
      accessToken: "token-2", expiresAt: "2030-01-01T00:00:00Z",
      user: { id: "2", nome: "Outra loja", email: "admin@example.com", cargo: "Administrador", idOrganizacao: 9 },
    })}>Switch organization</button>
  </>;
}

describe("AppProvider session lifecycle", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    restoreMock.mockReturnValue({ accessToken: "token", user: { id: "1", nome: "Admin", cargo: "Administrador", idOrganizacao: 7 } });
    subscribeMock.mockReturnValue(unsubscribeMock);
    logoutMock.mockResolvedValue(undefined);
    fetchStockLimitMock.mockResolvedValue(10);
  });

  it("clears the user and authentication state when the HTTP layer clears the session", () => {
    const view = render(<AppProvider><SessionView /></AppProvider>);
    expect(screen.getByText("authenticated")).toBeInTheDocument();

    act(() => subscribeMock.mock.calls[0][0]());

    expect(screen.getByText("signed-out")).toBeInTheDocument();
    expect(screen.getByText("no-user")).toBeInTheDocument();
    expect(restoreMock).toHaveBeenCalledOnce();
    view.unmount();
    expect(unsubscribeMock).toHaveBeenCalledOnce();
  });

  it("leaves the application signed out even when server logout fails", async () => {
    logoutMock.mockRejectedValueOnce(new Error("Network Error"));
    const user = userEvent.setup();
    render(<AppProvider><SessionView /></AppProvider>);
    await user.click(screen.getByRole("button", { name: "Logout" }));
    await waitFor(() => expect(screen.getByText("signed-out")).toBeInTheDocument());
    expect(screen.getByText("no-user")).toBeInTheDocument();
  });

  it("initializes the selected mock categories", async () => {
    render(<AppProvider><SessionView /></AppProvider>);
    await screen.findByText("stock-limit:10");

    expect(screen.getByText("Amadeirados, Ambarados, Cítricos, Florais")).toBeInTheDocument();
  });

  it("loads the organization limit on session restore without visiting settings", async () => {
    render(<AppProvider><SessionView /></AppProvider>);
    expect(screen.getByText("stock-loading")).toBeInTheDocument();
    expect(screen.queryByText("stock-limit:6")).not.toBeInTheDocument();
    await screen.findByText("stock-limit:10");
    expect(fetchStockLimitMock).toHaveBeenCalledWith(7);
  });

  it("uses zero when the backend has no critical limit", async () => {
    fetchStockLimitMock.mockResolvedValue(null);
    render(<AppProvider><SessionView /></AppProvider>);
    await screen.findByText("stock-limit:0");
  });

  it("exposes loading failures and allows a retry", async () => {
    fetchStockLimitMock.mockRejectedValueOnce(new Error("offline"));
    render(<AppProvider><SessionView /></AppProvider>);
    await screen.findByText("Não foi possível carregar o limite de estoque. Tente novamente.");
    await userEvent.click(screen.getByRole("button", { name: "Retry stock" }));
    await screen.findByText("stock-limit:10");
    expect(fetchStockLimitMock).toHaveBeenCalledTimes(2);
  });

  it("ignores responses from a previous organization", async () => {
    let resolvePrevious!: (limit: number) => void;
    fetchStockLimitMock.mockReturnValueOnce(new Promise<number>(resolve => { resolvePrevious = resolve; }));
    fetchStockLimitMock.mockResolvedValueOnce(20);
    render(<AppProvider><SessionView /></AppProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Switch organization" }));
    await screen.findByText("stock-limit:20");
    await act(async () => resolvePrevious(5));
    expect(screen.getByText("stock-limit:20")).toBeInTheDocument();
    expect(fetchStockLimitMock).toHaveBeenLastCalledWith(9);
  });

  it("does not overwrite a saved limit with an older loading response", async () => {
    let resolvePrevious!: (limit: number) => void;
    fetchStockLimitMock.mockReturnValueOnce(new Promise<number>(resolve => { resolvePrevious = resolve; }));
    render(<AppProvider><SessionView /></AppProvider>);
    await userEvent.click(screen.getByRole("button", { name: "Saved limit" }));
    await act(async () => resolvePrevious(5));
    expect(screen.getByText("stock-limit:12")).toBeInTheDocument();
  });
});