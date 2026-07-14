import { useCallback, useEffect, useState } from "react";

interface ContextMenuState<T> {
  x: number;
  y: number;
  target: T;
}

export function useContextMenu<T>() {
  const [menu, setMenu] = useState<ContextMenuState<T> | null>(null);

  const openMenu = useCallback((e: React.MouseEvent, target: T) => {
    e.preventDefault();
    e.stopPropagation();
    setMenu({ x: e.clientX, y: e.clientY, target });
  }, []);

  const closeMenu = useCallback(() => setMenu(null), []);

  useEffect(() => {
    if (!menu) return;

    const handleClose = () => closeMenu();
    const handleScroll = () => closeMenu();
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };

    const timer = setTimeout(() => {
      window.addEventListener("click", handleClose);
      window.addEventListener("contextmenu", handleClose);
      window.addEventListener("scroll", handleScroll, true);
      window.addEventListener("keydown", handleEscape);
    }, 0);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("click", handleClose);
      window.removeEventListener("contextmenu", handleClose);
      window.removeEventListener("scroll", handleScroll, true);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [menu, closeMenu]);

  return { menu, openMenu, closeMenu };
}