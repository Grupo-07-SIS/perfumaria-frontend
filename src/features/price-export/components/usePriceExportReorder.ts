import { useEffect, useRef, useState } from "react";
import type { ButtonHTMLAttributes, PointerEvent } from "react";
import type { PriceExportItem } from "../models/price-export.models";

export function usePriceExportReorder<T extends HTMLElement>(
  items: PriceExportItem[],
  reorderItem: (sourceKey: string, targetKey: string) => void,
  scrollMode: "container" | "ancestor",
) {
  const containerRef = useRef<T>(null);
  const dragRef = useRef<{ key: string; pointerId: number; x: number; y: number } | null>(null);
  const frameRef = useRef<number | null>(null);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [targetKey, setTargetKey] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const targetAt = (x: number, y: number) => {
    const container = containerRef.current;
    const row = document.elementFromPoint(x, y)?.closest<HTMLElement>("[data-item-key]");
    return container && row && container.contains(row) ? row.dataset.itemKey ?? null : null;
  };

  const stopDrag = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    dragRef.current = null;
    setDraggingKey(null);
    setTargetKey(null);
  };

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  const moveTo = (sourceKey: string, targetKey: string) => {
    const item = items.find(value => value.key === sourceKey);
    const targetIndex = items.findIndex(value => value.key === targetKey);
    if (!item || targetIndex < 0 || sourceKey === targetKey) return;
    reorderItem(sourceKey, targetKey);
    setAnnouncement(`${item.name} movido para a posição ${targetIndex + 1} de ${items.length}.`);
  };

  const startDrag = (event: PointerEvent<HTMLButtonElement>, key: string) => {
    if (event.button !== 0 || !event.isPrimary || dragRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { key, pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    setDraggingKey(key);
    setTargetKey(key);

    const scrollWhileDragging = () => {
      const drag = dragRef.current;
      const container = containerRef.current;
      if (!drag || !container) return;
      let scrollContainer: HTMLElement | null = container;
      if (scrollMode === "ancestor") {
        scrollContainer = container.parentElement;
        while (scrollContainer && !(["auto", "scroll"].includes(getComputedStyle(scrollContainer).overflowY) && scrollContainer.scrollHeight > scrollContainer.clientHeight)) {
          scrollContainer = scrollContainer.parentElement;
        }
      }
      if (scrollContainer) {
        const bounds = scrollContainer.getBoundingClientRect();
        const top = Math.max(bounds.top, 0);
        const bottom = Math.min(bounds.bottom, window.innerHeight);
        if (drag.x >= bounds.left && drag.x <= bounds.right) {
          if (drag.y < top + 40) scrollContainer.scrollTop -= 8;
          else if (drag.y > bottom - 40) scrollContainer.scrollTop += 8;
        }
      } else if (scrollMode === "ancestor") {
        if (drag.y < 40) window.scrollBy(0, -8);
        else if (drag.y > window.innerHeight - 40) window.scrollBy(0, 8);
      }
      setTargetKey(targetAt(drag.x, drag.y));
      frameRef.current = requestAnimationFrame(scrollWhileDragging);
    };
    frameRef.current = requestAnimationFrame(scrollWhileDragging);
  };

  const getHandleProps = (item: PriceExportItem, index: number, location = ""): ButtonHTMLAttributes<HTMLButtonElement> => ({
    "aria-label": `Reorganizar ${item.name}${location}, posição ${index + 1} de ${items.length}`,
    "aria-keyshortcuts": "ArrowUp ArrowDown",
    title: "Arraste para reorganizar",
    onPointerDown: event => startDrag(event, item.key),
    onPointerMove: event => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      drag.x = event.clientX;
      drag.y = event.clientY;
      setTargetKey(targetAt(drag.x, drag.y));
    },
    onPointerUp: event => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const target = targetAt(event.clientX, event.clientY);
      if (target) moveTo(drag.key, target);
      stopDrag();
    },
    onPointerCancel: event => {
      if (dragRef.current?.pointerId === event.pointerId) stopDrag();
    },
    onLostPointerCapture: event => {
      if (dragRef.current?.pointerId === event.pointerId) stopDrag();
    },
    onKeyDown: event => {
      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
      event.preventDefault();
      const target = items[index + (event.key === "ArrowUp" ? -1 : 1)];
      if (target) moveTo(item.key, target.key);
    },
  });

  return { containerRef, draggingKey, targetKey, announcement, getHandleProps };
}
