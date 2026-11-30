import { useEffect, useMemo, useState } from "react";
import { logger } from "../../../core/logging/logger";
import { actionToast } from "../../../shared/services/action-toast";
import type { PriceExportItem, PriceExportLayout } from "../models/price-export.models";
import { fetchPriceExportItems, makePriceExportTables } from "../services/price-export.service";

export function usePriceExportFacade() {
  const [items, setItems] = useState<PriceExportItem[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [layout, setLayout] = useState<PriceExportLayout>("separate");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    fetchPriceExportItems().then(result => {
      if (active) setItems(result);
    }).catch((cause: unknown) => {
      logger.error("Não foi possível carregar os preços para exportação.", cause);
      if (active) setError(cause instanceof Error && cause.message.includes("preço")
        ? cause.message
        : "Não foi possível carregar as precificações. Tente novamente.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [attempt]);

  const byKey = useMemo(() => new Map(items.map(item => [item.key, item])), [items]);
  const selected = selectedKeys.flatMap(key => {
    const item = byKey.get(key);
    return item ? [item] : [];
  });
  const filtered = items.filter(item => item.name.toLocaleLowerCase("pt-BR").includes(search.trim().toLocaleLowerCase("pt-BR")));
  const tables = makePriceExportTables(selected, layout);

  const toggleItem = (key: string) => setSelectedKeys(current =>
    current.includes(key) ? current.filter(value => value !== key) : [...current, key]);
  const reorderItem = (sourceKey: string, targetKey: string) => setSelectedKeys(current => {
    const sourceIndex = current.indexOf(sourceKey);
    const targetIndex = current.indexOf(targetKey);
    if (sourceIndex < 0 || targetIndex < 0 || sourceIndex === targetIndex) return current;
    const next = [...current];
    next.splice(sourceIndex, 1);
    next.splice(targetIndex, 0, sourceKey);
    return next;
  });

  const exportFile = async (format: "pdf" | "excel") => {
    if (tables.length === 0 || exporting) return;
    setExporting(true);
    try {
      if (format === "pdf") {
        const { downloadPricePdf } = await import("../services/price-export-pdf");
        await downloadPricePdf(tables);
      } else {
        const { downloadPriceExcel } = await import("../services/price-export-excel");
        await downloadPriceExcel(tables);
      }
      actionToast.success("Arquivo gerado com sucesso.");
    } catch (cause) {
      logger.error("Não foi possível exportar a tabela de preços.", cause);
      actionToast.error("Não foi possível gerar o arquivo.", "Tente novamente.");
    } finally {
      setExporting(false);
    }
  };

  return {
    items, selected, selectedKeys, filtered, tables, search, setSearch, layout, setLayout,
    loading, error, retry: () => setAttempt(value => value + 1), exporting, toggleItem, reorderItem, exportFile,
  };
}
