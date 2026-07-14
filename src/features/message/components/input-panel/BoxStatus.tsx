import { useActionMessageStore } from "@/features/message/store/useActionMessageStore";
import { Button } from "@/shared/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/shared/components/ui/popover";
import { useOverlayStore } from "@/shared/store/useOverlayStore";
import { Forward, Pen, Reply, X } from "lucide-react";
import { getFullName } from "@/shared/libs/userHelper";
import { MessageRenderer } from "../..";

const BoxStatus = () => {
  const {
    mode,
    activeMessage,
    resetAll,
    forwardList,
    toggleHideSenderName,
    toggleHideCaption,
    hideSenderName,
    hideCaption,
  } = useActionMessageStore();
  const setForwardOpen = useOverlayStore((state) => state.setForwardOpen);

  if (!mode) return null;

  const isSingleForward = forwardList?.length === 1;
  const forwardSenders = [
    ...new Set(forwardList?.map((item) => getFullName(item?.sender))),
  ].join(", ");

  const modeConfigs = {
    reply: {
      icon: <Reply className="h-4 w-4 text-primary" />,
      image: activeMessage?.image,
    },
    edit: {
      icon: <Pen className="h-3.5 w-3.5 text-amber-500" />,
      image: activeMessage?.image,
    },
    forward: {
      icon: <Forward className="h-4 w-4 text-orange-500" />,
      image: isSingleForward && forwardList?.[0]?.image ? forwardList[0].image : undefined,
    },
  };

  const currentConfig = modeConfigs[mode];

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-2 bg-muted/60 border-t border-b text-xs animate-in slide-in-from-bottom-2 duration-150 select-none">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        <div className="shrink-0">{currentConfig?.icon}</div>
        {currentConfig?.image && (
          <img
            src={currentConfig.image}
            className="w-8 h-8 rounded object-cover shrink-0"
            alt="Preview"
          />
        )}
        <div className="truncate flex-1">
          {mode === "reply" && (
            <>
              <span className="font-semibold text-primary block">
                {getFullName(activeMessage?.sender)}
              </span>
              <span className="text-muted-foreground truncate block">
                <MessageRenderer text={activeMessage?.text || `[${activeMessage?.type}]`} />
              </span>
            </>
          )}

          {mode === "edit" && (
            <>
              <span className="font-semibold text-amber-500 block">Edit Message</span>
              <span className="text-muted-foreground truncate block">
                <MessageRenderer text={activeMessage?.text || `[${activeMessage?.type}]`} />
              </span>
            </>
          )}

          {mode === "forward" && forwardList && (
            <Popover>
              <PopoverTrigger className="flex-col flex text-left font-medium hover:underline text-primary truncate max-w-sm w-full">
                <span>
                  {isSingleForward ? "Forward message" : `Forward ${forwardList.length} messages`}
                </span>
                <span className="text-muted-foreground font-normal truncate block">
                  {isSingleForward ? (
                    <>
                      {getFullName(forwardList[0]?.sender)}:
                      {forwardList[0]?.text ? (
                        <MessageRenderer text={forwardList[0].text} />
                      ) : (
                        `[${forwardList[0]?.type}]`
                      )}
                    </>
                  ) : (
                    `from ${forwardSenders}`
                  )}
                </span>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-1.5" align="start">
                <PopoverTitle
                  className="cursor-pointer px-2 py-1.5 text-xs rounded hover:bg-muted font-normal"
                  onClick={() => setForwardOpen(true)}
                >
                  Change conversation
                </PopoverTitle>
                <PopoverTitle
                  className="cursor-pointer px-2 py-1.5 text-xs rounded hover:bg-muted font-normal"
                  onClick={toggleHideSenderName}
                >
                  Hide sender name:
                  <span className="font-bold">{hideSenderName ? "ON" : "OFF"}</span>
                </PopoverTitle>
                {forwardList.some((f) => f.type === "image") && (
                  <PopoverTitle
                    className="cursor-pointer px-2 py-1.5 text-xs rounded hover:bg-muted font-normal"
                    onClick={toggleHideCaption}
                  >
                    Hide caption: <span className="font-bold">{hideCaption ? "ON" : "OFF"}</span>
                  </PopoverTitle>
                )}
              </PopoverContent>
            </Popover>
          )}
        </div>
      </div>

      <Button
        onClick={resetAll}
        variant="ghost"
        size="icon"
        className="h-6 w-6 rounded-full shrink-0"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
};

export default BoxStatus;
