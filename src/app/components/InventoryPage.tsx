import { lazy, Suspense, useEffect, useState } from "react";
import { useLocation } from "react-router";
import { useApp } from "../../core/store/AppContext";
import { PeractTabs, PeractTabsContent, PeractTabsList, PeractTabsTrigger } from "../../shared/components/peract-tabs";

const ProductsPage = lazy(() => import("../../features/products/ProductsPage").then(module => ({ default: module.ProductsPage })));
const DecantsPage = lazy(() => import("../../features/decants/DecantsPage").then(module => ({ default: module.DecantsPage })));
const BodySplashPage = lazy(() => import("../../features/body-splash/BodySplashPage").then(module => ({ default: module.BodySplashPage })));

export function PerfumeInventoryPage() {
  const { currentUser } = useApp();
  const location = useLocation();
  const isAdmin = currentUser?.cargo === "Administrador";
  const [tab, setTab] = useState(location.pathname === "/decants" || !isAdmin ? "fractionated" : "whole");
  useEffect(() => {
    setTab(location.pathname === "/decants" || !isAdmin ? "fractionated" : "whole");
  }, [location.pathname, isAdmin]);

  return <PeractTabs value={isAdmin ? tab : "fractionated"} onValueChange={setTab} className="gap-0">
    <PeractTabsList aria-label="Apresentações de perfumes" className="mx-4 mt-4 lg:mx-6 lg:mt-6">
      {isAdmin && <PeractTabsTrigger data-tour="tour-perfume-whole-tab" value="whole">Frascos inteiros</PeractTabsTrigger>}
      <PeractTabsTrigger data-tour="tour-perfume-fractionated-tab" value="fractionated">Fracionados (Decants)</PeractTabsTrigger>
    </PeractTabsList>
    <Suspense fallback={<p className="p-4">Carregando...</p>}>
      {isAdmin && <PeractTabsContent value="whole"><ProductsPage /></PeractTabsContent>}
      <PeractTabsContent value="fractionated"><DecantsPage /></PeractTabsContent>
    </Suspense>
  </PeractTabs>;
}

export function BodySplashInventoryPage() {
  const { currentUser } = useApp();
  const isAdmin = currentUser?.cargo === "Administrador";

  return <PeractTabs defaultValue="whole" className="gap-0">
    <PeractTabsList data-tour="tour-body-splash-tabs" aria-label="Apresentações de Body Splash" className="mx-4 mt-4 lg:mx-6 lg:mt-6">
      <PeractTabsTrigger data-tour="tour-body-splash-whole-tab" value="whole">Frascos inteiros</PeractTabsTrigger>
      <PeractTabsTrigger data-tour="tour-body-splash-fractionated-tab" value="fractionated">Fracionados</PeractTabsTrigger>
    </PeractTabsList>
    <Suspense fallback={<p className="p-4">Carregando...</p>}>
      <PeractTabsContent value="whole">
        {isAdmin ? <ProductsPage tipoProduto="BODY_SPLASH" /> : <BodySplashPage display="whole" />}
      </PeractTabsContent>
      <PeractTabsContent value="fractionated"><BodySplashPage display="fractionated" /></PeractTabsContent>
    </Suspense>
  </PeractTabs>;
}
