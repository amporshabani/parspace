import { useCallback, useEffect, useRef } from "react";

interface UseSwipeToReplyOptions {
  onReply: () => void;
  disabled?: boolean;
  threshold?: number; 
  maxDrag?: number; 
}

export const useSwipeToReply = ({
  onReply,
  disabled = false,
  threshold = 60,
  maxDrag = 80,
}: UseSwipeToReplyOptions) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const iconRef = useRef<HTMLDivElement>(null);

  const startX = useRef(0);
  const startY = useRef(0);
  const isHorizontal = useRef<boolean | null>(null);
  const triggered = useRef(false);
  const onReplyRef = useRef(onReply);
  onReplyRef.current = onReply;

  const applyTransform = useCallback(
    (dragX: number) => {
      const content = contentRef.current;
      const icon = iconRef.current;
      if (content) content.style.transform = `translateX(${dragX}px)`;

      if (icon) {
        const progress = Math.min(Math.abs(dragX) / threshold, 1);
        icon.style.opacity = String(progress);
        icon.style.transform = `scale(${0.6 + progress * 0.4})`;
        if (progress >= 1) {
          icon.classList.remove("bg-muted", "text-muted-foreground");
          icon.classList.add("bg-primary", "text-primary-foreground");
        } else {
          icon.classList.remove("bg-primary", "text-primary-foreground");
          icon.classList.add("bg-muted", "text-muted-foreground");
        }
      }
    },
    [threshold],
  );

  const resetTransform = useCallback(
    (animate: boolean) => {
      if (contentRef.current) {
        contentRef.current.style.transition = animate ? "transform 0.25s ease-out" : "none";
      }
      applyTransform(0);
    },
    [applyTransform],
  );

  useEffect(() => {
    const el = contentRef.current;
    if (!el || disabled) return;

    const onTouchStart = (e: TouchEvent) => {
      const touch = e.touches[0];
      startX.current = touch.clientX;
      startY.current = touch.clientY;
      isHorizontal.current = null;
      triggered.current = false;
      el.style.transition = "none";
    };

    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      const deltaX = touch.clientX - startX.current;
      const deltaY = touch.clientY - startY.current;

      if (isHorizontal.current === null) {
        if (Math.abs(deltaX) < 6 && Math.abs(deltaY) < 6) return;
        isHorizontal.current = Math.abs(deltaX) > Math.abs(deltaY);
      }
      if (!isHorizontal.current) return;

      if (deltaX > 0) {
        applyTransform(0);
        return;
      }

      e.preventDefault(); 
      const clamped = Math.max(deltaX, -maxDrag);
      applyTransform(clamped);

      if (!triggered.current && Math.abs(clamped) >= threshold) {
        triggered.current = true;
        navigator.vibrate?.(10); 
      }
    };

    const onTouchEnd = () => {
      if (triggered.current) onReplyRef.current();
      resetTransform(true);
      isHorizontal.current = null;
      triggered.current = false;
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [disabled, maxDrag, threshold, applyTransform, resetTransform]);

  return { contentRef, iconRef };
};
