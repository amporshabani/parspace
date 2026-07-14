import { Input } from "@/shared/components/ui/input";
import { useDebounce } from "@/shared/hooks/utils/useDebounce";
import axios from "axios";
import { Loader2, Search, Smile } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/popover";
import { Button } from "@/shared/components/ui/button";

interface Emoji {
  id: string;
  name: string;
  url: string;
  category: string;
  unicode: string;
}

const EMOJI_CATEGORIES = [
  "Smileys",
  "People",
  "Objects",
  "Symbols",
  "Travel & Places",
  "Food & Drink",
  "Flags",
  "Animals & Nature",
  "Activity",
];

interface EmojiPickerProps {
  onEmojiSelect: (unicode: string) => void;
  isInlineOpen?: boolean;
  isInline?: boolean;
}

const EmojiPicker = ({
  onEmojiSelect,
  isInlineOpen = false,
  isInline = false,
}: EmojiPickerProps) => {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [emojis, setEmojis] = useState<Emoji[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(EMOJI_CATEGORIES[0]);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 250);

  const shouldLoad = isInline ? isInlineOpen : isPopoverOpen;

  useEffect(() => {
    if (shouldLoad && emojis.length === 0) {
      setIsLoading(true);
      axios
        .get<Emoji[]>("/emojis/all-emojis.json")
        .then(({ data }) => setEmojis(data))
        .catch((err) => console.error("Failed to load emojis database:", err))
        .finally(() => setIsLoading(false));
    }
  }, [shouldLoad, emojis.length]);

  const visibleEmojis = useMemo(() => {
    if (debouncedSearch) {
      const term = debouncedSearch.toLowerCase();
      return emojis.filter((e) => e.name.toLowerCase().includes(term));
    }
    return emojis.filter((e) => e.category === selectedCategory);
  }, [emojis, selectedCategory, debouncedSearch]);

  const PickerContent = (
    <div className="w-full max-w-full h-72 sm:h-80 flex flex-col overflow-hidden bg-background min-w-0">
      <div className="p-2.5 border-b flex items-center gap-2 shrink-0 bg-muted/10 ">
        <Search className="w-4 h-4 text-muted-foreground shrink-0" />
        <Input
          placeholder="Search for an emoji..."
          className="border-none focus-visible:ring-0  h-6 text-sm bg-transparent shadow-none p-2"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
       
        />
      </div>

      <div className="flex-1 p-3 overflow-y-auto relative min-h-0 custom-scrollbar">
        {isLoading && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
            <Loader2 className="animate-spin text-primary w-5 h-5" />
          </div>
        )}

        {visibleEmojis.length > 0 ? (
          <div className="grid grid-cols-8 sm:grid-cols-9 gap-2 justify-items-center">
            {visibleEmojis.map((emoji) => (
              <img
                key={emoji.id}
                src={emoji.url.replace("./", "/")}
                alt={emoji.unicode}
                title={emoji.name.split("_")[0]}
                width={30}
                height={30}
                onMouseDown={(e) => {
                  e.preventDefault();
                }}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onEmojiSelect(emoji.unicode);
                }}
                className="transition transform hover:scale-125 active:scale-90 cursor-pointer p-0.5 rounded-md hover:bg-muted object-contain aspect-square select-none"
                loading="lazy"
              />
            ))}
          </div>
        ) : (
          !isLoading && (
            <div className="text-center text-xs text-muted-foreground mt-8">No emojis found.</div>
          )
        )}
      </div>

      <div className="p-2 border-t overflow-x-auto flex gap-1 bg-muted/20 shrink-0 custom-scrollbar w-full max-w-full min-w-0">
        {EMOJI_CATEGORIES.map((category) => (
          <Button
            key={category}
            type="button"
            disabled={!!searchTerm}
            onMouseDown={(e) => {
              e.preventDefault();
            }}
            onClick={(e) => {
              e.preventDefault();
              setSelectedCategory(category);
            }}
            className={`px-2.5 h-6 text-[11px] font-medium rounded-full transition whitespace-nowrap shrink-0
              ${
                selectedCategory === category && !searchTerm
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "bg-background border text-muted-foreground hover:bg-muted"
              }`}
          >
            {category}
          </Button>
        ))}
      </div>
    </div>
  );

  if (isInline) {
    if (!isInlineOpen) return null;
    return <div className="border-t w-full max-w-full overflow-hidden">{PickerContent}</div>;
  }

  return (
    <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
      <PopoverTrigger asChild>
        <Button type="button" size="icon" variant="ghost" className="h-9 w-9 rounded-full shrink-0">
          <Smile className="h-5 w-5 text-muted-foreground hover:text-foreground transition-colors" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="center"
        sideOffset={12}
        onFocusOutside={(event) => event.preventDefault()}
        className="p-0 border shadow-2xl w-96 overflow-hidden rounded-xl bg-popover"
      >
        {PickerContent}
      </PopoverContent>
    </Popover>
  );
};

export default EmojiPicker;
