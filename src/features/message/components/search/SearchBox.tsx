import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { ArrowLeft, ChevronDown, ChevronUp, Loader2, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useJumpToMessage } from "../../hooks/ui/useJumpToMessage";
import { useSearchMessages } from "../../hooks/queries/useSearchMessages";
import { useMessageSearchStore } from "../../store/useMessageSearchStore";
import SearchResults from "./SearchResults";

interface SearchBoxProps {
  chatId: string;
}
const SearchBox = ({ chatId }: SearchBoxProps) => {
  const {
    searchQuery,
    setSearchQuery,
    setFoundMessages,
    isHideSearchResult,
    setIsSearching,
    nextResult,
    prevResult,
    toggleHideSearchResult,
  } = useMessageSearchStore();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleCloseSearch = () => {
    setIsSearching(false);
    setSearchQuery("");
  };

  const {
    data: searchData,
    isLoading: isSearchLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useSearchMessages({ chatId, searchQuery });

  const foundMessages = searchData?.pages.flatMap((page) => page.data) || [];
  const hasMinLength = searchQuery.trim().length >= 2;

  useEffect(() => {
    if (hasMinLength && searchData) {
      setIsDropdownOpen(true);
      const ids = foundMessages.map((m) => m._id);
      setFoundMessages(ids);
    } else if (!hasMinLength) {
      setIsDropdownOpen(false);
      setFoundMessages([]);
    }
  }, [foundMessages, hasMinLength, searchData, setFoundMessages]);

  const { jumpTo } = useJumpToMessage(chatId);
  const setCurrentIndexById = useMessageSearchStore((state) => state.setCurrentIndexById);

  const handleJumpToMessage = (messageId: string) => {
    setCurrentIndexById(messageId);
    jumpTo(messageId);
    toggleHideSearchResult();
  };
  return (
    <div className="absolute inset-0 bg-card z-40 flex items-center px-4 gap-2 md:static md:bg-transparent md:p-0 w-full transition-all duration-300">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleCloseSearch}
        className="rounded-full md:hidden shrink-0 hover:bg-muted"
      >
        <ArrowLeft className="h-5 w-5 text-muted-foreground" />
      </Button>

      <Popover open={isDropdownOpen} onOpenChange={setIsDropdownOpen}>
        <PopoverTrigger asChild>
          <div className="relative flex-1 w-full">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center justify-center pointer-events-none z-10">
              {isSearchLoading ? (
                <Loader2 className="h-4 w-4 text-primary animate-spin" />
              ) : (
                <Search className="h-4 w-4 text-muted-foreground" />
              )}
            </div>

            <Input
              autoFocus
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => hasMinLength && setIsDropdownOpen(true)}
              placeholder="Search in chat..."
              className="pl-9 pr-[100px] w-full bg-muted/50 border-none focus-visible:ring-2 focus-visible:ring-primary  h-9 transition-all duration-200 text-sm rounded-sm"
            />

            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 z-20">
              {searchQuery && (
                <>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={foundMessages.length === 0}
                    className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextResult();
                    }}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={foundMessages.length === 0}
                    className="h-7 w-7 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      prevResult();
                    }}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchQuery("");
                  setIsSearching(false);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          side="bottom"
          sideOffset={8}
          className="hidden md:block w-[var(--radix-popover-trigger-width)] p-4 bg-popover border border-border/80 rounded-xl shadow-xl z-50 max-h-[450px] overflow-y-auto custom-scrollbar"
          onOpenAutoFocus={(e) => e.preventDefault()}
        >
          {isSearchLoading ? (
            <div className="flex justify-center py-4">
              <Loader2 className="h-5 w-5 text-primary animate-spin" />
            </div>
          ) : foundMessages.length > 0 ? (
            <>
              <p className="text-[11px] text-muted-foreground border-b border-border/60 pb-2 mb-2 font-semibold tracking-wide uppercase">
                Search results for "{searchQuery}"
              </p>
              <SearchResults
                messages={foundMessages}
                hasNextPage={hasNextPage}
                isFetchingNextPage={isFetchingNextPage}
                fetchNextPage={fetchNextPage}
                variant="desktop"
                onClick={handleJumpToMessage}
              />
            </>
          ) : (
            <p className="text-xs text-muted-foreground text-center py-4 font-medium">
              No results found.
            </p>
          )}
        </PopoverContent>
      </Popover>

      <div className="block md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-md border-b border-border shadow-xl z-50 max-h-[calc(100vh-180px)] overflow-y-auto custom-scrollbar p-4 animate-in fade-in slide-in-from-top-1 duration-200">
        {!hasMinLength ? (
          <p className="text-xs text-muted-foreground text-center py-4 font-medium">
            Type at least 2 characters to search...
          </p>
        ) : isSearchLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-5 w-5 text-primary animate-spin" />
          </div>
        ) : foundMessages.length > 0 ? (
          !isHideSearchResult && (
            <SearchResults
              messages={foundMessages}
              hasNextPage={hasNextPage}
              isFetchingNextPage={isFetchingNextPage}
              fetchNextPage={fetchNextPage}
              variant="mobile"
              onClick={handleJumpToMessage}
            />
          )
        ) : (
          <p className="text-xs text-muted-foreground text-center py-4 font-medium">
            No results found for "{searchQuery}"
          </p>
        )}
      </div>
    </div>
  );
};

export default SearchBox;
