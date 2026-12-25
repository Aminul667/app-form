"use client";

import { Label } from "@/components/ui/label";
import { FileText, Upload, X } from "lucide-react";
import { ReactNode, useEffect, useRef, useState } from "react";
import {
  Control,
  FieldErrors,
  FieldValues,
  get,
  Path,
  useController,
} from "react-hook-form";

export type UploadZoneCtx = {
  maxFileSizeMB: number;
  /** Max number of files allowed (the `maxImages` prop). */
  maxFiles: number;
  /** How many more files can still be added. */
  remaining: number;
  /** True while files are being dragged over the upload zone. */
  isDragging: boolean;
};

export interface FormImageUploadProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  errors?: FieldErrors<T>;
  maxImages?: number;
  maxFileSizeMB?: number;
  /**
   * Accepted file types, same syntax as the input's `accept` attribute
   * (e.g. "image/*", "application/pdf", ".png,.jpg"). Defaults to "image/*".
   * Also enforced for drag-and-drop, which bypasses the native attribute.
   */
  accept?: string;
  label?: string;
  labelClass?: string;
  containerClass?: string;
  uploadZoneInner?: ReactNode | ((ctx: UploadZoneCtx) => ReactNode);
}

/* ---------------------------------- */
/* Helpers                             */
/* ---------------------------------- */

/** Mirrors the input `accept` attribute so drag-and-drop gets the same rules. */
const matchesAccept = (file: File, accept: string) => {
  const tokens = accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
  if (tokens.length === 0) return true;

  const type = file.type.toLowerCase();
  const fileName = file.name.toLowerCase();

  return tokens.some((token) => {
    if (token.startsWith(".")) return fileName.endsWith(token);
    if (token.endsWith("/*")) return type.startsWith(token.slice(0, -1));
    return type === token;
  });
};

const reorder = <V,>(arr: V[], from: number, to: number) => {
  const copy = arr.slice();
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
};

const hasFiles = (e: React.DragEvent) =>
  Array.from(e.dataTransfer.types).includes("Files");

/**
 * Owns one object URL per file. Created and revoked inside an effect so it is
 * safe under StrictMode (the re-run creates a fresh URL) and never leaks.
 */
const FilePreview = ({ file, alt }: { file: File; alt: string }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const isImage = file.type.startsWith("image/");

  useEffect(() => {
    const img = imgRef.current;
    if (!isImage || !img) return;
    const url = URL.createObjectURL(file);
    img.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  if (!isImage) {
    return (
      <div className="w-full h-24 rounded-lg border border-black/10 bg-slate-50 flex flex-col items-center justify-center gap-1 px-2">
        <FileText className="w-6 h-6 text-slate-500" />
        <span className="w-full truncate text-center text-xs text-slate-600">
          {file.name}
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      alt={alt}
      className="w-full h-24 object-cover rounded-lg border border-black/10"
    />
  );
};

/* ---------------------------------- */
/* Component                           */
/* ---------------------------------- */

const AppFileUploader = <T extends FieldValues>({
  name,
  control,
  errors,
  label = "Upload Images",
  maxImages = 10,
  maxFileSizeMB = 10,
  accept = "image/*",
  uploadZoneInner,
  labelClass,
  containerClass,
}: FormImageUploadProps<T>) => {
  // The form value is the single source of truth, so reset() / setValue()
  // are always reflected in the previews.
  const { field } = useController({ name, control });
  const files: File[] = Array.isArray(field.value) ? field.value : [];

  const [isDragging, setIsDragging] = useState(false);
  const [rejections, setRejections] = useState<string[]>([]);
  const dragIndexRef = useRef<number | null>(null);

  // Stable React keys derived from file metadata; a counter suffix keeps
  // identical-looking files unique. Pure, so it survives reorder/remove.
  const seenKeys = new Map<string, number>();
  const keys = files.map((file) => {
    const base = `${file.name}-${file.size}-${file.lastModified}`;
    const n = seenKeys.get(base) ?? 0;
    seenKeys.set(base, n + 1);
    return `${base}#${n}`;
  });

  const remaining = Math.max(0, maxImages - files.length);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;

    const problems: string[] = [];
    const valid: File[] = [];

    Array.from(incoming).forEach((file) => {
      if (!matchesAccept(file, accept)) {
        problems.push(`${file.name}: file type not allowed`);
      } else if (file.size > maxFileSizeMB * 1024 * 1024) {
        problems.push(`${file.name}: larger than ${maxFileSizeMB}MB`);
      } else {
        valid.push(file);
      }
    });

    const accepted = valid.slice(0, remaining);
    const overflow = valid.length - accepted.length;
    if (overflow > 0) {
      problems.push(
        `${overflow} file${overflow > 1 ? "s" : ""} skipped: maximum is ${maxImages}`
      );
    }

    setRejections(problems);
    if (accepted.length > 0) {
      field.onChange([...files, ...accepted]);
    }
  };

  const removeFile = (index: number) => {
    setRejections([]);
    field.onChange(files.filter((_, i) => i !== index));
  };

  /* Upload zone: drop files from the OS */
  const onZoneDragOver = (e: React.DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = remaining > 0 ? "copy" : "none";
    setIsDragging(true);
  };

  const onZoneDragLeave = (e: React.DragEvent) => {
    // Ignore leave events fired when moving between child elements
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const onZoneDrop = (e: React.DragEvent) => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  /* Preview grid: reorder existing files */
  const onTileDragStart = (index: number) => () => {
    dragIndexRef.current = index;
  };

  const onTileDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // allow drop (and stop the browser opening OS files)
  };

  const onTileDrop = (dropIndex: number) => (e: React.DragEvent) => {
    e.preventDefault();
    const from = dragIndexRef.current;
    dragIndexRef.current = null;
    if (from == null || from === dropIndex) return;
    field.onChange(reorder(files, from, dropIndex));
  };

  const renderUploadZoneInner = () => {
    const ctx: UploadZoneCtx = {
      maxFileSizeMB,
      maxFiles: maxImages,
      remaining,
      isDragging,
    };

    if (typeof uploadZoneInner === "function") return uploadZoneInner(ctx);
    if (uploadZoneInner) return uploadZoneInner;

    return (
      <div className="flex flex-col items-center gap-2">
        <Upload className="w-10 h-10" />
        <span className="font-medium">
          {isDragging ? "Drop to upload" : "Drop files or click to browse"}
        </span>
        <span className="text-sm">
          {accept === "image/*" ? "Images" : "Files"} · up to {maxFileSizeMB}MB
          each
        </span>
      </div>
    );
  };

  // `get` resolves nested names like "profile.photos". The value is an array,
  // so a schema error on one file lands at e.g. "photos.2": fall back to the
  // first per-file message when there is no array-level one.
  // Cast because newer react-hook-form types get()'s result as unknown.
  const fieldError = get(errors, name) as
    | ({ message?: string; root?: { message?: string } } & Array<
        { message?: string } | undefined
      >)
    | undefined;
  const errorMessage: string | undefined =
    fieldError?.message ??
    fieldError?.root?.message ??
    (Array.isArray(fieldError)
      ? fieldError.find((e) => e?.message)?.message
      : undefined);

  return (
    <div className="space-y-4">
      <Label className={labelClass ? labelClass : "text-sm font-medium"}>
        {label} (Max {maxImages})
      </Label>

      {/* Upload Zone */}
      <div
        onDragOver={onZoneDragOver}
        onDragLeave={onZoneDragLeave}
        onDrop={onZoneDrop}
        data-dragging={isDragging || undefined}
        className={
          containerClass
            ? containerClass
            : `border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                isDragging ? "border-black/60 bg-black/5" : "border-black/30"
              }`
        }
      >
        <input
          type="file"
          accept={accept}
          multiple
          className="hidden"
          id={name}
          disabled={remaining === 0}
          onChange={(e) => {
            addFiles(e.target.files);
            // Clear so picking the same file again still fires onChange
            e.target.value = "";
          }}
        />
        <label
          htmlFor={name}
          className={remaining === 0 ? "cursor-not-allowed" : "cursor-pointer"}
        >
          {renderUploadZoneInner()}
        </label>
      </div>

      {/* Files that were not added */}
      {rejections.length > 0 && (
        <ul className="text-amber-600 text-sm space-y-0.5">
          {rejections.map((msg, i) => (
            <li key={i}>{msg}</li>
          ))}
        </ul>
      )}

      {/* Preview grid with drag-and-drop reordering */}
      {files.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {files.map((file, index) => (
            <div
              key={keys[index]}
              className="relative"
              draggable
              onDragStart={onTileDragStart(index)}
              onDragOver={onTileDragOver}
              onDrop={onTileDrop(index)}
            >
              <FilePreview file={file} alt={`Preview ${index + 1}`} />
              <button
                type="button"
                onClick={() => removeFile(index)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 cursor-pointer"
                aria-label={`Remove ${file.name}`}
              >
                <X className="w-3 h-3" />
              </button>

              <div className="absolute bottom-1 left-1 right-1 text-center text-[10px] bg-white/70 rounded px-1">
                drag to reorder
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error Message */}
      {errorMessage && (
        <p className="text-red-500 text-sm mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

export default AppFileUploader;
