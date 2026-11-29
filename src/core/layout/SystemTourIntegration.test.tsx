import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CallBackProps } from "react-joyride";
import type { SystemTourStep } from "./systemTour";

const { app, mobile, joyride, toastError, unexpectedRequests } = vi.hoisted(() => ({
  app: { current: {} },
  mobile: { value: false },
  joyride: { current: undefined as undefined | {
    callback: (event: Partial<CallBackProps>) => void;
    run: boolean;
    stepIndex: number;
    steps: SystemTourStep[];
  } },
  toastError: vi.fn(),
  unexpectedRequests: [] as string[],
}));

vi.mock("../store/AppContext", () => ({ useApp: () => app.current }));
vi.mock("react-router", async importOriginal => ({
  ...await importOriginal<typeof import("react-router")>(),
  createBrowserRouter: vi.fn(),
}));
vi.mock("../../shared/hooks/useIsMobile", () => ({ useIsMobile: () => mobile.value }));
vi.mock("../../shared/services/action-toast", () => ({ actionToast: { error: toastError, success: vi.fn() } }));
vi.mock("../../features/settings/repository/security-questions.repository", () => ({
  securityQuestionsRepository: { list: vi.fn().mockResolvedValue([]), save: vi.fn() },
}));
vi.mock("react-joyride", () => ({
  default: (props: typeof joyride.current) => {
    joyride.current = props;
    return null;
  },
  ACTIONS: { CLOSE: "close", PREV: "prev", SKIP: "skip" },
  EVENTS: { STEP_AFTER: "step:after", TARGET_NOT_FOUND: "error:target_not_found" },
  STATUS: { FINISHED: "finished", SKIPPED: "skipped" },
}));
vi.mock("../services/http-client", () => {
  const page = { content: [], totalPages: 0, totalElements: 0, number: 0, size: 10 };
  const responses: Record<string, unknown> = {
    "/produtos": page,
    "/produtos/filtros/categorias": [],
    "/categorias": [],
    "/decants": page,
    "/body-splash": page,
    "/clientes": page,
    "/fornecedores": [],
    "/funcionarios": [],
    "/vendas": page,
    "/vendas/resumo": {},
    "/vendas/pedidos-online": page,
    "/organizacoes/1": { idOrganizacao: 1, nome: "Loja", limite: 5 },
    "/dashboard/vendas-por-canal": { presencial: 0, whatsapp: 0, site: 0 },
    "/dashboard/kpis": {
      vendasPeriodo: { vendas: 0, comparacaoPeriodoAnterior: 0 },
      faturamentoPeriodo: { valor: 0, comparacaoAnterior: 0 },
      margemLucro: { valor: 0, comparacaoAnterior: 0 },
      ticketMedio: { valor: 0, comparacaoAnterior: 0 },
      clientesCadastrados: 0,
      produtosCriticos: 0,
    },
    "/dashboard/vendas-recentes": { vendas: [] },
    "/dashboard/top-produtos": { produtos: [] },
    "/dashboard/estoque-critico": { produtos: [] },
    "/dashboard/distribuicao-categorias": { categorias: [], totalPeriodo: 0 },
    "/dashboard/distribuicao-tipos-produto": { tipos: [], totalPeriodo: 0 },
    "/dashboard/series-temporais": { periodos: [] },
  };
  return {
    apiClient: {
      get: vi.fn(async (path: string) => {
        if (!(path in responses)) {
          unexpectedRequests.push(path);
          throw new Error(`Endpoint não simulado: ${path}`);
        }
        return { data: responses[path] };
      }),
    },
  };
});

import { appRoutes } from "../../app/routes";
import { getSystemTourSteps } from "./systemTour";

describe("tour completo com as rotas e telas reais", () => {
  beforeEach(() => {
    const NativeRequest = globalThis.Request;
    vi.stubGlobal("Request", class extends NativeRequest {
      constructor(input: RequestInfo | URL, init?: RequestInit) {
        super(input, { ...init, signal: undefined });
      }
    });
    joyride.current = undefined;
    toastError.mockClear();
    unexpectedRequests.length = 0;
    mobile.value = false;
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it.each([
    ["dono", true, true, false],
    ["administrador", true, false, false],
    ["funcionário", false, false, false],
    ["funcionário em tela compacta", false, false, true],
  ])("percorre todas as etapas para %s", async (_perfil, isAdmin, isOwner, isMobile) => {
    mobile.value = isMobile;
    app.current = {
      currentUser: { id: 1, idOrganizacao: 1, nome: "Usuário", cargo: isAdmin ? "Administrador" : "Funcionário", donoOrganizacao: isOwner },
      isLoggedIn: true,
      notifications: [],
      products: [],
      clientes: [],
      vendas: [],
      stockThresholds: { critico: 5 },
      setStockThresholds: vi.fn(),
      logout: vi.fn(),
    };

    const router = createMemoryRouter(appRoutes, { initialEntries: ["/"] });
    render(<RouterProvider router={router} />);
    if (isMobile) fireEvent.click(await screen.findByRole("button", { name: "Abrir menu" }, { timeout: 15000 }));
    fireEvent.click(await screen.findByRole("button", { name: "Escolher tour do sistema" }, { timeout: 15000 }));
    fireEvent.click(within(screen.getByRole("dialog", { name: "Seções do tour" })).getByRole("button", { name: "Tour completo" }));

    const steps = getSystemTourSteps(isAdmin);
    for (const [index, step] of steps.entries()) {
      await waitFor(() => expect(joyride.current).toMatchObject({ run: true, stepIndex: index }), { timeout: 6000 });
      expect(router.state.location.pathname, `Rota da etapa ${index + 1}: ${step.title}`).toBe(step.route);
      const displayedStep = joyride.current!.steps[index];
      expect(document.querySelector(displayedStep.target as string), `Alvo da etapa ${index + 1}: ${step.title}`).toBeInTheDocument();
      if (step.beforeTargetSelector) {
        const activator = document.querySelector(step.beforeTargetSelector);
        expect(activator, `Aba da etapa ${index + 1}: ${step.title}`).toBeInTheDocument();
        expect(activator?.getAttribute("aria-selected") ?? activator?.getAttribute("aria-pressed")).toBe("true");
      }
      if (step.route === "/bodysplash" && step.target === '[data-tour="tour-body-splash-header"]') {
        act(() => joyride.current!.callback({ index, action: "prev", type: "step:after" }));
        await waitFor(() => expect(joyride.current).toMatchObject({ run: true, stepIndex: index - 1 }), { timeout: 6000 });
        expect(document.querySelector('[data-tour="tour-body-splash-whole-tab"]')).toHaveAttribute("aria-selected", "true");
        act(() => joyride.current!.callback({ index: index - 1, action: "next", type: "step:after" }));
        await waitFor(() => expect(joyride.current).toMatchObject({ run: true, stepIndex: index }), { timeout: 6000 });
        expect(document.querySelector('[data-tour="tour-body-splash-fractionated-tab"]')).toHaveAttribute("aria-selected", "true");
      }
      if (!isAdmin) expect(["/estoque/produtos", "/estoque/categorias", "/clientes", "/vendas/historico"]).not.toContain(step.route);
      act(() => joyride.current!.callback({ index, action: "next", type: "step:after" }));
    }

    expect(toastError).not.toHaveBeenCalled();
    expect(unexpectedRequests).toEqual([]);
    await waitFor(() => expect(router.state.location.pathname).toBe("/"));
    router.dispose();
  }, 30000);
});
