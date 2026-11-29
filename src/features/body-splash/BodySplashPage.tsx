import { useBodySplashFacade } from "./facade/useBodySplashFacade";
import { BodySplashView } from "./components/BodySplashView";
export function BodySplashPage({ display = "all" }: { display?: "all" | "whole" | "fractionated" }) {
  const facade = useBodySplashFacade();
  return <BodySplashView {...facade} display={display} />;
}
