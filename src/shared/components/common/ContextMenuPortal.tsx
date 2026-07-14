import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";

interface Props {
  x: number;
  y: number;
  children: React.ReactNode;
}

export function ContextMenuPortal({ x, y, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x, y });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    let newX = x;
    let newY = y;
    if (x + rect.width > window.innerWidth) newX = window.innerWidth - rect.width - 8;
    if (y + rect.height > window.innerHeight) newY = window.innerHeight - rect.height - 8;
    setPos({ x: newX, y: newY });
  }, [x, y]);

  return createPortal(
    <div
      ref={ref}
      style={{ position: "fixed", top: pos.y, left: pos.x, zIndex: 9999 }}
      className="min-w-[180px] rounded-md border bg-popover text-popover-foreground shadow-md p-1"
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </div>,
    document.body,
  );
}