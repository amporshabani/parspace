import { EmptySvg } from "@/shared/components/graphics/EmptySvg";
import { Loading } from "@/shared/components/graphics/Loading";
import { NoResultsSvg } from "@/shared/components/graphics/NoResultsSvg";
import { EmptyState } from "@/shared/components/common/EmptyState";
import { LoadingState } from "@/shared/components/common/LoadingState";
import { useAuth } from "@/shared/hooks/global/useAuth";
import { useInfiniteScroll } from "@/shared/hooks/utils/useInfiniteScroll";
import { useParams } from "react-router";
import UserItem from "../../../contact/components/UserItem";
import { useChatSearchStore } from "../../store/useChatSearchStore";
import ChatItem from "./ChatItem";
import { useSearchChats } from "../../hooks/queries/useSearchChats";

const ChatList = () => {
  const { user } = useAuth();
  const { slug } = useParams<{ slug?: string }>();

  const { debouncedQuery } = useChatSearchStore();

  const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useSearchChats(debouncedQuery);

  const observerTargetRef = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  });

  if (isLoading) {
    return <LoadingState icon={<Loading size={100} />} />;
  }

  const allResults = data?.pages.flatMap((page) => page.data.data) || [];

  const isSearching = debouncedQuery.length > 0;

  if (allResults.length === 0) {
    return isSearching ? (
      <EmptyState icon={<NoResultsSvg />} message={`No results found for "${debouncedQuery}"`} />
    ) : (
      <EmptyState
        icon={<EmptySvg />}
        message='Welcome to the app! Search for "Parsa" or any other user to start a conversation.'
      />
    );
  }

  return (
    <div className="flex flex-col gap-1 py-2 overflow-y-auto flex-1 custom-scrollbar">
      {allResults.map((item) => {
        if (item.itemType === "user") {
          return <UserItem user={item} key={`user-${item._id}`} />;
        }
        return <ChatItem chat={item} key={`chat-${item._id}`} userId={user?._id} slug={slug} />;
      })}

      {hasNextPage && (
        <div ref={observerTargetRef} className="w-full flex justify-center py-3">
          {isFetchingNextPage ? (
            <LoadingState message="Loading more..." />
          ) : (
            <div className="h-1 w-full" />
          )}
        </div>
      )}
    </div>
  );
};

export default ChatList;
