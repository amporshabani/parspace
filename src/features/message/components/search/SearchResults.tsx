import { useInfiniteScroll } from "@/shared/hooks/utils/useInfiniteScroll";
import { Loader2 } from "lucide-react";
import type { IMessage } from "../../types";
import MessageRenderer from "../message-list/parts/MessageRenderer";
import { Button } from "@/shared/components/ui/button";

interface SearchResultsProps {
  messages: IMessage[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  variant: "mobile" | "desktop";
  onClick: (messageId: string) => void;
}

 const SearchResults = ({
  messages,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  variant,
  onClick,
}: SearchResultsProps) => {
  const isMobile = variant === "mobile";

  const  observerTargetRef  = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  return (
    <div className="flex flex-col gap-2 sm:gap-2.5 ">
      {messages.map((message) => {
        const senderName =
          message.sender && typeof message.sender === "object" ? message.sender.firstName : "User";

        return (
          <Button
            key={message._id}
            type="button"
            onClick={() => onClick(message._id)}
            className={`w-full rounded-xl border border-transparent p-3 text-left text-xs transition-all duration-200 ${
              isMobile
                ? "bg-muted/40 shadow-sm hover:bg-muted/80 active:scale-[0.99]"
                : "bg-muted/30 hover:border-border/50 hover:bg-muted/70 hover:shadow-sm"
            }`}
          >
            <p
              className={`mb-1 font-semibold text-primary ${
                isMobile ? "text-xs" : "text-[11px] tracking-wide"
              }`}
            >
              {senderName}
            </p>
            <div className="break-words leading-relaxed text-foreground/90">
              <MessageRenderer text={message.text} />
            </div>
          </Button>
        );
      })}

      {hasNextPage && (
        <div ref={observerTargetRef} className="w-full flex justify-center py-4">
          {isFetchingNextPage ? (
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              Loading more...
            </span>
          ) : (
            <div className="h-1 w-full" />
          )}
        </div>
      )}
    </div>
  );
};


export default SearchResults;