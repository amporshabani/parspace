export const scrollToMessage = (messageId: string) => {
  const element = document.querySelector(`[data-message-id="${messageId}"]`);

  if (element) {
element.scrollIntoView({ behavior: "auto", block: "center" });

    element.classList.add("animate-highlight");

    setTimeout(() => {
      element.classList.remove("animate-highlight");
    }, 2000);

    return true;
  }

  return false;
};
