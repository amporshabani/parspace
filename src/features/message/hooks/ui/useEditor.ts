import { useRef, useState, useEffect } from "react";
import { createEmojiImageTag } from "@/features/message/utils/emojisHelper";

export const useEditor = (mode: string, activeMessage: any) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [isEditorEmpty, setIsEditorEmpty] = useState(true);

  const skipFocusResetRef = useRef(false);

  useEffect(() => {
    if (editorRef.current) {
      if (mode === "reply") editorRef.current.focus();

      if (mode === "edit" && activeMessage) {
        editorRef.current.innerHTML = activeMessage.text || "";
        setIsEditorEmpty(!activeMessage.text);
        editorRef.current.focus();
      } else if (mode === "") {
        editorRef.current.innerHTML = "";
        setIsEditorEmpty(true);
      }
    }
  }, [mode, activeMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Backspace") {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0) return;

      const range = selection.getRangeAt(0);

      if (range.collapsed) {
        const container = range.startContainer;
        const offset = range.startOffset;

        if (container.nodeType === Node.ELEMENT_NODE) {
          const targetNode = container.childNodes[offset - 1];
          if (
            targetNode &&
            targetNode.nodeName === "IMG" &&
            (targetNode as HTMLElement).hasAttribute("data-emoji-unicode")
          ) {
            e.preventDefault(); 
            targetNode.remove(); 

            if (editorRef.current) {
              setIsEditorEmpty(editorRef.current.innerText.trim() === "");
            }
            return;
          }
        }

        if (container.nodeType === Node.TEXT_NODE && offset === 0) {
          const previousSibling = container.previousSibling;
          if (
            previousSibling &&
            previousSibling.nodeName === "IMG" &&
            (previousSibling as HTMLElement).hasAttribute("data-emoji-unicode")
          ) {
            e.preventDefault();
            previousSibling.remove();

            if (editorRef.current) {
              setIsEditorEmpty(editorRef.current.innerText.trim() === "");
            }
            return;
          }
        }
      }
    }
  };

  const handleInput = () => {
    const editor = editorRef.current;
    if (!editor) return;

    const text = editor.innerText.trim();
    const isEmpty = text === "";

    setIsEditorEmpty(isEmpty);

    if (isEmpty) {
      editor.innerHTML = "";
      return;
    }

    const emojiRegex =
      /((?![\u{23}-\u1F6F3]([^\u{FE0F}]|$))\p{Emoji}(?:(?!\u{200D})\p{EComp}|(?=\u{200D})\u{200D}\p{Emoji})*)/gu;

    if (emojiRegex.test(editor.innerHTML)) {
      const selection = window.getSelection();
      let savedRange: Range | null = null;
      if (selection && selection.rangeCount > 0) {
        savedRange = selection.getRangeAt(0).cloneRange();
      }

      editor.innerHTML = editor.innerHTML.replace(emojiRegex, (match) => {
        const codePoints = Array.from(match)
          .map((char) => char.codePointAt(0)?.toString(16))
          .filter(Boolean)
          .join("-");

        if (!codePoints) return match;

        const emojiUrl = `/emojis/all/${codePoints}.webp`;

        return createEmojiImageTag(codePoints, emojiUrl, "emoji");
      });

      if (savedRange && selection) {
        try {
          placeCaretAtEnd(editor);
        } catch (e) {
          console.error("Caret restoration failed", e);
        }
      }
    }
  };

  const handleEmojiSelect = (unicode: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    editor.focus();

    const emojiUrl = `/emojis/all/${unicode}.webp`;
    const imgTag = createEmojiImageTag(unicode, emojiUrl, "emoji");

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);

      if (editor.contains(range.commonAncestorContainer)) {
        range.deleteContents();

        const el = document.createElement("div");
        el.innerHTML = imgTag;
        const frag = document.createDocumentFragment();
        let node;
        let lastNode;
        while ((node = el.firstChild)) {
          lastNode = frag.appendChild(node);
        }
        range.insertNode(frag);

        if (lastNode) {
          const newRange = document.createRange();
          newRange.setStartAfter(lastNode);
          newRange.collapse(true);
          selection.removeAllRanges();
          selection.addRange(newRange);
        }
      } else {
        editor.innerHTML += imgTag;
        placeCaretAtEnd(editor);
      }
    } else {
      editor.innerHTML += imgTag;
      placeCaretAtEnd(editor);
    }

    setIsEditorEmpty(false);
  };

  const handleMobileEmojiSelect = (unicode: string) => {
    skipFocusResetRef.current = true;
    handleEmojiSelect(unicode);
  };

  const checkShouldCloseEmoji = (): boolean => {
    if (skipFocusResetRef.current) {
      skipFocusResetRef.current = false;
      return false;
    }
    return true;
  };

  const placeCaretAtEnd = (el: HTMLElement) => {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
  };

  const clearEditor = () => {
    if (editorRef.current) {
      editorRef.current.innerHTML = "";
      setIsEditorEmpty(true);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();

    const text = e.clipboardData.getData("text/plain");
    if (!text) return;

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    const range = selection.getRangeAt(0);
    range.deleteContents();

    const textNode = document.createTextNode(text);
    range.insertNode(textNode);

    range.setStartAfter(textNode);
    range.collapse(true);
    selection.removeAllRanges();
    selection.addRange(range);

    if (editorRef.current) {
      const isEmpty = editorRef.current.innerText.trim() === "";
      setIsEditorEmpty(isEmpty);
    }
  };

  return {
    editorRef,
    isEditorEmpty,
    setIsEditorEmpty,
    handleInput,
    handleEmojiSelect,
    handleMobileEmojiSelect,
    checkShouldCloseEmoji,
    clearEditor,
    handlePaste,
    handleKeyDown,
  };
};
