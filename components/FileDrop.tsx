"use client";

import { useRef } from "react";

interface FileDropProps {
  title: string;
  hint: string;
  accept: string;
  fileName: string | null;
  onFile: (file: File) => void;
}

export default function FileDrop({
  title,
  hint,
  accept,
  fileName,
  onFile,
}: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList | null) {
    if (files && files[0]) onFile(files[0]);
  }

  return (
    <div
      onClick={() => inputRef.current?.click()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        handleFiles(e.dataTransfer.files);
      }}
      className="cursor-pointer rounded-lg border border-dashed border-emerald-300 bg-emerald-50/40 px-3 py-2.5 transition hover:border-emerald-400 hover:bg-emerald-50"
    >
      <p className="text-sm font-semibold text-slate-800">{title}</p>
      <p className="mt-0.5 text-xs text-slate-500">{hint}</p>
      <p className="mt-2 flex items-center gap-2 text-xs">
        <span className="shrink-0 rounded-md bg-slate-900 px-2.5 py-1 font-medium text-white">
          Choose file
        </span>
        {fileName ? (
          <span className="truncate font-medium text-emerald-700">
            ✓ {fileName}
          </span>
        ) : (
          <span className="text-slate-400">No file chosen</span>
        )}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
