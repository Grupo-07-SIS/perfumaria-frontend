import { useEffect, useRef, useState } from "react";
import { actionToast } from "../../../shared/services/action-toast";
import { useApp } from "../../../core/store/AppContext";
import { useDebouncedValue } from "../../../shared/hooks/useDebouncedValue";
import { DEFAULT_PAGE_SIZE } from "../../../shared/hooks/usePagination";
import type { BodySplashCategoryOption, BodySplashItem, BodySplashModalFormValues, BodySplashNewProductForm, BodySplashProductOption } from "../models/body-splash.models";
import { createBodySplash, createBodySplashStockItem, fetchBodySplashCatalog, fetchBodySplashCategories, removeBodySplash, removeBodySplashStockItem, updateBodySplash, updateBodySplashStockItem } from "../services/body-splash.service";

export function useBodySplashFacade() {
  const { currentUser } = useApp();
  const [items, setItems] = useState<BodySplashItem[]>([]);
  const [productOptions, setProductOptions] = useState<BodySplashProductOption[]>([]);
  const [categories, setCategories] = useState<BodySplashCategoryOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editItem, setEditItem] = useState<BodySplashItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<BodySplashItem | null>(null);
  const [editStockItem, setEditStockItem] = useState<BodySplashProductOption | null>(null);
  const [deleteStockItem, setDeleteStockItem] = useState<BodySplashProductOption | null>(null);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [currentPage, setCurrentPageState] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const requestId = useRef(0);
  const debouncedSearch = useDebouncedValue(search.trim());

  useEffect(() => {
    let isMounted = true;
    fetchBodySplashCategories()
      .then(result => {
        if (isMounted) setCategories(result);
      })
      .catch(() => {
        if (isMounted) setError("Não foi possível carregar as famílias olfativas.");
      });
    const currentRequestId = ++requestId.current;
    fetchBodySplashCatalog()
      .then(catalog => {
        if (currentRequestId !== requestId.current) return;
        setItems(catalog.page.content);
        setCurrentPageState(1);
        setTotalElements(catalog.page.totalElements);
        setTotalPages(Math.max(1, catalog.page.totalPages));
        setProductOptions(catalog.productOptions);
        setError(catalog.productOptionsError ?? "");
      })
      .catch(() => {
        if (currentRequestId === requestId.current) setError("Não foi possível carregar os preços de Body Splash.");
      })
      .finally(() => {
        if (currentRequestId === requestId.current) setIsLoading(false);
      });
    return () => {
      isMounted = false;
      requestId.current += 1;
    };
  }, []);

  const loadPage = async (page: number, busca: string) => {
    const currentRequestId = ++requestId.current;
    setIsLoading(true);
    setError("");
    try {
      const catalog = await fetchBodySplashCatalog({ busca, page: page - 1, size: DEFAULT_PAGE_SIZE });
      if (currentRequestId !== requestId.current) return;
      setItems(catalog.page.content);
      setCurrentPageState(page);
      setTotalElements(catalog.page.totalElements);
      setTotalPages(Math.max(1, catalog.page.totalPages));
      setProductOptions(catalog.productOptions);
      setError(catalog.productOptionsError ?? "");
    } catch {
      if (currentRequestId !== requestId.current) return;
      setError("Não foi possível carregar os preços de Body Splash.");
    } finally {
      if (currentRequestId === requestId.current) setIsLoading(false);
    }
  };

  const searchBy = async (busca: string) => {
    setSubmittedSearch(busca);
    await loadPage(1, busca);
  };
  const setCurrentPage = (page: number) => loadPage(page, submittedSearch);

  const submitSearch = () => searchBy(search.trim());

  useEffect(() => {
    if (debouncedSearch === submittedSearch) return;
    void searchBy(debouncedSearch);
  }, [debouncedSearch]);

  const filtered = items;

  const handleSave = async (values: BodySplashModalFormValues) => {
    const isEditing = Boolean(editItem);
    setError("");
    try {
      if (editItem) {
        const saved = await updateBodySplash(editItem, values);
        setItems(prev => prev.map(item => item.id === saved.id ? saved : item));
      } else {
        const saved = await createBodySplash(values);
        setItems(prev => [...prev, saved].slice(0, DEFAULT_PAGE_SIZE));
        setTotalElements(totalElements + 1);
        setTotalPages(Math.max(1, Math.ceil((totalElements + 1) / DEFAULT_PAGE_SIZE)));
        if (totalElements >= DEFAULT_PAGE_SIZE || submittedSearch) await loadPage(1, submittedSearch);
      }
      setEditItem(null);
      setShowModal(false);
      actionToast.success(editItem ? "Body Splash atualizado com sucesso!" : "Body Splash cadastrado com sucesso!", "Verifique-o na lista de Body Splash.");
    } catch (requestError) {
      setError("Não foi possível salvar o Body Splash.");
      actionToast.error(isEditing ? "Não foi possível atualizar o Body Splash." : "Não foi possível cadastrar o Body Splash.");
      throw requestError;
    }
  };
  const handleCreateProduct = async (values: BodySplashNewProductForm) => {
    setError("");
    const isEditingStock = editStockItem !== null;
    try {
      if (editStockItem) await updateBodySplashStockItem(editStockItem.id, values);
      else await createBodySplashStockItem(values);
    } catch (requestError) {
      const message = isEditingStock ? "Não foi possível atualizar o Body Splash inteiro." : "Não foi possível cadastrar o Body Splash no estoque.";
      setError(message);
      actionToast.error(message);
      throw requestError;
    }
    setShowProductModal(false);
    setEditStockItem(null);
    actionToast.success(isEditingStock ? "Body Splash inteiro atualizado com sucesso!" : "Body Splash cadastrado no estoque com sucesso!", "Verifique-o na lista de Body Splash inteiros.");
    if (isEditingStock) {
      // O nome do item pode aparecer tambem na tabela de fracionados.
      await loadPage(currentPage, submittedSearch);
      return;
    }
    try {
      const catalog = await fetchBodySplashCatalog({ page: currentPage - 1, size: DEFAULT_PAGE_SIZE });
      setProductOptions(catalog.productOptions);
      setError(catalog.productOptionsError ?? "");
    } catch {
      setError("O Body Splash foi cadastrado, mas não foi possível atualizar a lista.");
    }
  };
  const confirmDeleteStockItem = async () => {
    if (!deleteStockItem) return;
    setError("");
    try {
      await removeBodySplashStockItem(deleteStockItem);
    } catch {
      setError("Não foi possível excluir o Body Splash inteiro.");
      actionToast.error("Não foi possível excluir o Body Splash inteiro.");
      return;
    }
    setDeleteStockItem(null);
    actionToast.success("Body Splash inteiro excluído com sucesso!", "Os preços por frasco vinculados também foram removidos.");
    // A exclusao do item tambem desativa seus precos fracionados no backend.
    await loadPage(currentPage, submittedSearch);
  };
  const fmt = (v: number) => `R$ ${v.toFixed(2).replace(".", ",")}`;
  const confirmDelete = async () => {
    if (!deleteItem) return;
    setError("");
    try {
      const deletedId = await removeBodySplash(deleteItem);
      setItems(prev => prev.filter(item => item.id !== deletedId));
      const remaining = Math.max(0, totalElements - 1);
      const remainingPages = Math.max(1, Math.ceil(remaining / DEFAULT_PAGE_SIZE));
      setTotalElements(remaining);
      setTotalPages(remainingPages);
      if (totalElements > DEFAULT_PAGE_SIZE || submittedSearch) await loadPage(Math.min(currentPage, remainingPages), submittedSearch);
      setDeleteItem(null);
      actionToast.success("Body Splash excluído com sucesso!", "A lista de Body Splash foi atualizada.");
    } catch {
      setError("Não foi possível excluir o Body Splash.");
      actionToast.error("Não foi possível excluir o Body Splash.");
    }
  };
  return {
    canManagePrices: currentUser?.cargo === "Administrador",
    items,
    productOptions,
    categories,
    isLoading,
    error,
    showModal,
    setShowModal,
    showProductModal,
    setShowProductModal,
    editItem,
    setEditItem,
    deleteItem,
    setDeleteItem,
    editStockItem,
    setEditStockItem,
    deleteStockItem,
    setDeleteStockItem,
    confirmDeleteStockItem,
    search,
    setSearch,
    submitSearch,
    filtered,
    currentPage,
    setCurrentPage,
    totalElements,
    totalPages,
    firstItem: filtered.length === 0 ? 0 : (currentPage - 1) * DEFAULT_PAGE_SIZE + 1,
    lastItem: Math.min((currentPage - 1) * DEFAULT_PAGE_SIZE + filtered.length, totalElements),
    handleSave,
    handleCreateProduct,
    fmt,
    confirmDelete
  };
}
