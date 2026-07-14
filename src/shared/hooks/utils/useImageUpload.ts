import { useState, type ChangeEvent, type MouseEvent } from "react";

export const useImageUpload = () => {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const removeFile = (e?: MouseEvent) => {
    e?.preventDefault();
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
  };

  return { file, preview, handleFileChange, removeFile };
};
