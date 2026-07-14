import { useEffect, useRef, useState } from "react";

interface UseInfiniteScrollProps {
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage?: () => void;
  rootMargin?: string;
  threshold?: number;
}

export const useInfiniteScroll = ({
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  rootMargin = "30px", 
  threshold = 0.0,
}: UseInfiniteScrollProps) => {
  const observerRef = useRef<HTMLDivElement | null>(null);
  const [isSettled, setIsSettled] = useState(true);

  useEffect(() => {
    if (isFetchingNextPage) {
      setIsSettled(false);
    } else {
      const timer = setTimeout(() => {
        setIsSettled(true);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isFetchingNextPage]);

  useEffect(() => {
    const target = observerRef.current;
    if (!target || !hasNextPage || !fetchNextPage || !isSettled) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage();
        }
      },
      {
        root: null,
        rootMargin,
        threshold,
      },
    );

    observer.observe(target);

    return () => {
      observer.disconnect();
    };
  }, [hasNextPage, fetchNextPage, rootMargin, threshold, isSettled]);

  return observerRef;
};