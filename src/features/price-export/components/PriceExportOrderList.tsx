import { GripVertical, Trash2 } from "lucide-react";
import { PeractButton, PeractButtonPrimitive } from "../../../shared/components/peract-button";
import type { PriceExportItem } from "../models/price-export.models";
import { usePriceExportReorder } from "./usePriceExportReorder";

interface PriceExportOrderListProps {
  items: PriceExportItem[];
  reorderItem: (sourceKey: string, targetKey: string) => void;
  removeItem: (key: string) => void;
}

export function PriceExportOrderList({ items, reorderItem, removeItem }: PriceExportOrderListProps) {
  const drag = usePriceExportReorder<HTMLOListElement>(items, reorderItem, "container");

  return <>
    <p className="sr-only" role="status" aria-live="polite">{drag.announcement}</p>
    <ol ref={drag.containerRef} aria-label="Ordem dos produtos selecionados" tabIndex={0} className="max-h-[18rem] min-h-0 flex-1 space-y-1 overflow-y-scroll">
      {items.map((item, index) => <li key={item.key} data-item-key={item.key} className={`flex items-center gap-2 rounded-lg border peract-border-color p-1 ${drag.draggingKey === item.key ? "opacity-50" : ""} ${drag.draggingKey && drag.targetKey === item.key && drag.targetKey !== drag.draggingKey ? "ring-2 ring-inset ring-[#70243f]" : ""}`}>
        <PeractButtonPrimitive variant="plain" size="plain" className="min-h-10 min-w-10 shrink-0 cursor-grab touch-none select-none peract-font-color-muted active:cursor-grabbing" {...drag.getHandleProps(item, index)}><GripVertical size={18} /></PeractButtonPrimitive>
        <span className="w-6 shrink-0 text-center text-xs peract-font-color-muted">{index + 1}</span>
        <span className="min-w-0 flex-1 break-words text-sm">{item.name} <span className="text-xs peract-font-color-muted">({item.type === "perfume" ? "Perfume" : "Body Splash"})</span></span>
        <PeractButton theme="secondary" size="icon" className="group cursor-pointer hover:bg-red-100" action={() => removeItem(item.key)} aria-label={`Remover ${item.name}`} title="Remover"><Trash2 className="text-red-600 group-hover:text-red-800" size={16} /></PeractButton>
      </li>)}
    </ol>
  </>;
}
