import { useDebounce } from "@/shared/hooks/utils/useDebounce";
import { useChatSearchStore } from "../../store/useChatSearchStore";
import { Search } from "lucide-react";
import { Input } from "@/shared/components/ui/input";
import { useEffect } from "react";

export const ChatSearchInput = () => {
  const { searchQuery, setSearchQuery, setDebouncedQuery } = useChatSearchStore();
  const debouncedValue = useDebounce(searchQuery, 500);

  useEffect(() => {
    setDebouncedQuery(debouncedValue);
  }, [debouncedValue, setDebouncedQuery]);

  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search for users..."
        className="pl-9 w-full bg-muted/40 border-none rounded-sm"
      />
    </div>
  );
};
