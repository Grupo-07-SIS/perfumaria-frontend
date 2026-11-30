import { GripVertical } from "lucide-react";
import { PeractButtonPrimitive } from "../../../shared/components/peract-button";
import { PeractTableRoot, PeractTableHeader, PeractTableRow, PeractTableHead, PeractTableBody, PeractTableCell } from "../../../shared/components/peract-table";
import type { PriceExportTable } from "../models/price-export.models";
import { formatPrice } from "../services/price-export.service";
import { usePriceExportReorder } from "./usePriceExportReorder";

interface PriceExportPreviewTableProps {
  table: PriceExportTable;
  reorderItem: (sourceKey: string, targetKey: string) => void;
}

export function PriceExportPreviewTable({ table, reorderItem }: PriceExportPreviewTableProps) {
  const drag = usePriceExportReorder<HTMLDivElement>(table.items, reorderItem, "ancestor");

  return <section className="relative mt-5">
    <h3 className="mb-2 text-sm font-medium">{table.title}</h3>
    <p className="sr-only" role="status" aria-live="polite">{drag.announcement}</p>
    <div ref={drag.containerRef}><PeractTableRoot className="w-full min-w-max">
      <PeractTableHeader><PeractTableRow><PeractTableHead className="px-3 py-2 text-left">Produto</PeractTableHead>{table.volumes.map(volume => <PeractTableHead key={volume} className="px-3 py-2 text-right">{volume} ml</PeractTableHead>)}</PeractTableRow></PeractTableHeader>
      <PeractTableBody>{table.items.map((item, index) => <PeractTableRow key={item.key} data-item-key={item.key} className={`${drag.draggingKey === item.key ? "opacity-50" : ""} ${drag.draggingKey && drag.targetKey === item.key && drag.targetKey !== drag.draggingKey ? "bg-rose-100" : ""}`}>
        <PeractTableCell className="px-3 py-2"><div className="flex items-center gap-1">
          <PeractButtonPrimitive variant="plain" size="plain" className="min-h-8 min-w-8 shrink-0 cursor-grab touch-none select-none peract-font-color-muted active:cursor-grabbing" {...drag.getHandleProps(item, index, " na prévia")}><GripVertical size={16} /></PeractButtonPrimitive>
          <span>{item.name}</span>
        </div></PeractTableCell>
        {table.volumes.map(volume => <PeractTableCell key={volume} className="px-3 py-2 text-right">{item.prices[volume] === undefined ? "—" : formatPrice(item.prices[volume])}</PeractTableCell>)}
      </PeractTableRow>)}</PeractTableBody>
    </PeractTableRoot></div>
  </section>;
}
