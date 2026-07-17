import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Upload, X, CheckCircle, ImageIcon } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';

/**
 * ImageUpload
 *
 * Drag-and-drop + click-to-browse image upload component.
 * Uses FileReader for preview (more compatible than URL.createObjectURL).
 * All errors are shown inline; no alerts or console.log.
 *
 * Props:
 *   onSuccess   fn(url)  — called with the returned Firebase URL
 *   onError     fn(err)  — optional error callback
 *   folder      string   — e.g. 'products/images' (sent to backend)
 *   maxSizeMB   number   — default 5
 *   accept      string   — MIME types, default 'image/jpeg,image/png,image/webp'
 *   label       string   — optional label text above the dropzone
 *   disabled    boolean
 */
function ImageUpload({
  onSuccess,
  onError,
  folder,
  maxSizeMB = 5,
  accept = 'image/jpeg,image/png,image/webp',
  label,
  disabled = false,
}) {
  const { upload, progress, status, url, error, reset } = useUpload();

  const inputRef = useRef(null);
  const fileReaderRef = useRef(null);

  const [preview, setPreview] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);

  // Sync url success back to parent
  useEffect(() => {
    if (status === 'success' && url) {
      onSuccess?.(url);
    }
  }, [status, url, onSuccess]);

  // Sync errors back to parent
  useEffect(() => {
    if (status === 'error' && error) {
      setLocalError(error);
      onError?.(error);
    }
  }, [status, error, onError]);

  // Cleanup FileReader on unmount
  useEffect(() => {
    return () => {
      if (fileReaderRef.current) {
        fileReaderRef.current.abort();
      }
    };
  }, []);

  const allowedTypes = accept
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  // ── Preview generation via FileReader ────────────────────────────────────

  const generatePreview = useCallback((file) => {
    if (fileReaderRef.current) {
      fileReaderRef.current.abort();
    }
    const reader = new FileReader();
    fileReaderRef.current = reader;
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  }, []);

  // ── File handling ─────────────────────────────────────────────────────────

  const handleFile = useCallback(
    (file) => {
      if (!file || disabled) return;

      setLocalError(null);

      // Client-side validation (mirrors uploadService — fail fast)
      const isTypeOk =
        allowedTypes.length === 0 || allowedTypes.includes(file.type);
      if (!isTypeOk) {
        const friendlyTypes = allowedTypes
          .map((t) => t.split('/')[1]?.toUpperCase() ?? t)
          .join(', ');
        setLocalError(`Only ${friendlyTypes} files are allowed`);
        return;
      }

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setLocalError(`File exceeds ${maxSizeMB}MB limit`);
        return;
      }

      generatePreview(file);

      upload(file, {
        endpoint: '/upload/image',
        allowedTypes,
        maxSizeMB,
        folder,
      });
    },
    [disabled, allowedTypes, maxSizeMB, folder, upload, generatePreview]
  );

  // ── Drag events ───────────────────────────────────────────────────────────

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  // ── Input change ──────────────────────────────────────────────────────────

  const handleInputChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      // Reset input so the same file can be re-selected after removal
      e.target.value = '';
    },
    [handleFile]
  );

  // ── Remove / Reset ────────────────────────────────────────────────────────

  const handleRemove = useCallback(
    (e) => {
      e.stopPropagation();
      setPreview(null);
      setLocalError(null);
      if (fileReaderRef.current) {
        fileReaderRef.current.abort();
      }
      reset();
    },
    [reset]
  );

  // ── Keyboard open ─────────────────────────────────────────────────────────

  const handleKeyDown = useCallback(
    (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !disabled && status !== 'uploading') {
        e.preventDefault();
        inputRef.current?.click();
      }
    },
    [disabled, status]
  );

  // ── Derived state ─────────────────────────────────────────────────────────

  const isUploading = status === 'uploading';
  const isSuccess = status === 'success';
  const hasError = !!localError;
  const hasPreview = !!preview;

  const dropzoneClasses = [
    'relative flex flex-col items-center justify-center rounded-2xl border-2 p-6 transition-all duration-200 cursor-pointer select-none',
    isUploading || disabled ? 'pointer-events-none opacity-60' : '',
    hasError
      ? 'border-red-400 bg-red-50 dark:bg-red-500/5'
      : isSuccess
      ? 'border-green-400 bg-green-50 dark:bg-green-500/5'
      : isDragOver
      ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10 border-solid scale-[1.01]'
      : 'border-gray-300 dark:border-gray-600 border-dashed bg-gray-50 dark:bg-gray-800/40 hover:border-violet-400 dark:hover:border-violet-500',
  ]
    .filter(Boolean)
    .join(' ');

  const uniqueInputId = useRef(`image-upload-${crypto.randomUUID()}`).current;

  return (
    <div className="w-full space-y-2">
      {label && (
        <label
          htmlFor={uniqueInputId}
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {label}
        </label>
      )}

      <div
        role="button"
        tabIndex={disabled || isUploading ? -1 : 0}
        aria-busy={isUploading}
        aria-label={label || 'Image upload dropzone'}
        className={dropzoneClasses}
        onClick={() => !isUploading && !disabled && inputRef.current?.click()}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Hidden file input */}
        <input
          id={uniqueInputId}
          ref={inputRef}
          type="file"
          accept={accept}
          className="sr-only"
          onChange={handleInputChange}
          disabled={disabled || isUploading}
          aria-hidden="true"
        />

        {/* ── Preview + success state ── */}
        {hasPreview ? (
          <div className="relative w-full flex flex-col items-center gap-3">
            <div className="relative">
              <img
                src={preview}
                alt="Upload preview"
                className="h-32 w-32 rounded-xl object-cover border border-gray-200 dark:border-gray-700 shadow-sm"
              />
              {/* Success badge */}
              {isSuccess && (
                <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-sm shadow-green-500/30">
                  <CheckCircle size={14} className="text-white" />
                </div>
              )}
            </div>

            {/* Progress bar */}
            {isUploading && (
              <div className="w-full max-w-[200px]">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Uploading…
                  </span>
                  <span className="text-xs font-medium text-violet-500">
                    {progress}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Remove button */}
            {!isUploading && (
              <button
                type="button"
                onClick={handleRemove}
                aria-label="Remove image"
                className="absolute top-0 right-0 w-6 h-6 rounded-full bg-gray-800/70 dark:bg-gray-900/80 text-white flex items-center justify-center hover:bg-red-500 transition-colors duration-200"
              >
                <X size={12} />
              </button>
            )}
          </div>
        ) : (
          /* ── Empty dropzone ── */
          <div className="flex flex-col items-center gap-3 py-2">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                isDragOver
                  ? 'bg-violet-500/10 text-violet-500'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500'
              }`}
            >
              {isDragOver ? <Upload size={22} /> : <ImageIcon size={22} />}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {isDragOver ? 'Drop image here' : 'Drop image or click to browse'}
              </p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                {accept
                  .split(',')
                  .map((t) => t.split('/')[1]?.toUpperCase() ?? t)
                  .join(', ')}{' '}
                · up to {maxSizeMB}MB
              </p>
            </div>
          </div>
        )}
      </div>

      {/* ── Inline error ── */}
      {hasError && (
        <p role="alert" className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5 px-1">
          <span className="shrink-0 w-3 h-3 rounded-full bg-red-500/15 inline-flex items-center justify-center">
            !
          </span>
          {localError}
        </p>
      )}
    </div>
  );
}

export default ImageUpload;
