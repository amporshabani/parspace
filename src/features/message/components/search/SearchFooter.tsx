import { useEffect } from "react";
import { ChevronDown, ChevronUp, List, MessageSquare, X } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { useMessageSearchStore } from "../../store/useMessageSearchStore";
import { useJumpToMessage } from "@/features/message/hooks/ui/useJumpToMessage";

const MIN_QUERY_LENGTH = 2;

interface SearchFooterProps {
  chatId: string;
}

const SearchFooter = ({ chatId }: SearchFooterProps) => {
  const isSearching = useMessageSearchStore((state) => state.isSearching);
  const searchQuery = useMessageSearchStore((state) => state.searchQuery);
  const foundMessageIds = useMessageSearchStore((state) => state.foundMessageIds);
  const currentIndex = useMessageSearchStore((state) => state.currentIndex);
  const nextResult = useMessageSearchStore((state) => state.nextResult);
  const prevResult = useMessageSearchStore((state) => state.prevResult);
  const resetSearch = useMessageSearchStore((state) => state.resetSearch);
  const toggleHideSearchResult = useMessageSearchStore((state) => state.toggleHideSearchResult);
  const isHideSearchResult = useMessageSearchStore((state) => state.isHideSearchResult);

  const { jumpTo } = useJumpToMessage(chatId);

  useEffect(() => {
    if (currentIndex >= 0) {
      const activeId = foundMessageIds[currentIndex];
      if (activeId) {
        jumpTo(activeId);
      }
    }
  }, [currentIndex, foundMessageIds, jumpTo]);
  
  if (!isSearching || searchQuery.trim().length < MIN_QUERY_LENGTH) return null;

  return (
    <div className="flex sm:hidden items-center justify-between gap-2 border-y border-border/60 bg-muted/40 px-2 sm:px-4 py-2.5 text-xs text-muted-foreground shadow-inner backdrop-blur-sm animate-in fade-in duration-200">
      <div className="flex min-w-0 items-center gap-1.5">
        <span className="hidden sm:inline shrink-0">Search results for:</span>
        <span className="min-w-0 truncate font-semibold text-foreground">"{searchQuery}"</span>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
        {foundMessageIds.length > 0 ? (
          <span className="rounded-md border border-border/40 bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground/80 shadow-sm">
            {currentIndex + 1} / {foundMessageIds.length}
          </span>
        ) : (
          <span className="rounded-md bg-destructive/10 px-2 py-0.5 text-[11px] font-medium text-destructive">
            No matches
          </span>
        )}

        <div className="flex items-center overflow-hidden rounded-lg border border-border/80 bg-background shadow-sm">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous result"
            className="h-7 w-7 rounded-none border-r border-border/60 text-foreground/70 hover:bg-muted"
            disabled={foundMessageIds.length <= 1}
            onClick={prevResult}
          >
            <ChevronUp className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next result"
            className="h-7 w-7 rounded-none text-foreground/70 hover:bg-muted"
            disabled={foundMessageIds.length <= 1}
            onClick={nextResult}
          >
            <ChevronDown className="h-4 w-4" />
          </Button>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-7 gap-1.5 rounded-lg bg-background px-2.5 text-[11px] font-medium shadow-sm hover:bg-muted"
          onClick={toggleHideSearchResult}
        >
          {isHideSearchResult ? (
            <>
              <List className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Show list</span>
            </>
          ) : (
            <>
              <MessageSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Show chat</span>
            </>
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close search"
          className="h-7 w-7 rounded-full text-muted-foreground transition-all hover:bg-destructive/10 hover:text-destructive"
          onClick={resetSearch}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default SearchFooter;
