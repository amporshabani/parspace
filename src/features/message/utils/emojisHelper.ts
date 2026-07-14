export const unicodeToEmoji = (unicodeStr: string): string => {
  try {
    return unicodeStr
      .split("-")
      .map((hex) => String.fromCodePoint(parseInt(hex, 16)))
      .join("");
  } catch (error) {
    console.error("Error parsing emoji unicode:", error);
    return "";
  }
};

export const getEmojiUrl = (unicode: string, category: string): string => {
  return `/emojis/${category}/${unicode}.webp`;
};

export const createEmojiImageTag = (unicode: string, url: string, className: string) => {
  return `<img 
    src="${url}" 
    alt="emoji" 
    data-emoji-unicode="${unicode}" 
    class="inline-block w-6 h-6 align-bottom mx-0.5 select-none pointer-events-none touch-callout-none ${className}" 
    contenteditable="false"
    draggable="false" 
  />`;
};

export const isOnlyEmojis = (htmlContent: string): boolean => {
  const cleanHtml = htmlContent.replace(/&nbsp;|\s|<br\s*\/?>/g, "");
  if (!cleanHtml) return false;

  const emojiImgRegex = /^(<img[^>]*data-emoji-unicode=[^>]*>)+$/i;

  return emojiImgRegex.test(cleanHtml);
};

export const convertEmojiImagesToText = (htmlContent: string): string => {
  if (!htmlContent) return "";

  // ایجاد یک المان موقت در حافظه برای پارس کردن راحت‌تر HTML
  const div = document.createElement("div");
  div.innerHTML = htmlContent;

  // پیدا کردن تمام تگ‌های عکسی که دیتای ایموجی دارند
  const emojiImages = div.querySelectorAll("img[data-emoji-unicode]");

  emojiImages.forEach((img) => {
    const unicode = img.getAttribute("data-emoji-unicode");
    if (unicode) {
      // تبدیل یونیکد به ایموجی واقعی متنی
      const textEmoji = unicodeToEmoji(unicode);
      // جایگزین کردن تگ عکس با ایموجی متنی
      img.replaceWith(textEmoji);
    }
  });

  // برگرداندن متن نهایی که حالا شامل ایموجی‌های واقعی است
  return div.innerText || div.textContent || "";
};
