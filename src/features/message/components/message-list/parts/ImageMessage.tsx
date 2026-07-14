import { useState } from "react";
import { NOTIFICATION_MESSAGES } from "@/shared/constants";
import { toast } from "sonner";

interface ImageMessageProps {
  imageUrl: string;
}

const ImageMessage = ({ imageUrl }: ImageMessageProps) => {
  const [isLoaded, setIsLoaded] = useState(false);

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    toast.info(NOTIFICATION_MESSAGES.imageViwer);
  };

  return (
    <div className="relative mb-2 overflow-hidden rounded-t-lg bg-muted max-w-full min-h-[150px] max-h-[320px]">
      {!isLoaded && <div className="absolute inset-0 bg-muted-foreground/10 animate-pulse" />}

      <img
        className={`w-full h-auto max-h-[320px] object-cover hover:scale-[1.02] cursor-pointer
          transition-all duration-300 ease-in-out
          ${isLoaded ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
        src={imageUrl}
        alt="Attachment"
        loading="lazy"
        onLoad={() => setIsLoaded(true)}
        onClick={handleImageClick}
      />
    </div>
  );
};

export default ImageMessage;
