import React, { useRef, useState, useCallback, useEffect } from 'react';
import {
  Upload,
  X,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  FileText,
  FileImage,
  FileSpreadsheet,
  File,
} from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';

// ── File icon helper (based on extension) ────────────────────────────────────

function getFileIcon(fileName) {
  const ext = fileName?.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext))
    return FileImage;
  if (['xls', 'xlsx', 'csv'].includes(ext)) return FileSpreadsheet;
  if (['pdf', 'doc', 'docx', 'txt'].includes(ext)) return FileText;
  return File;
}

// ── File size formatter ───────────────────────────────────────────────────────

function formatSize(bytes) {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * FileUpload
 *
 * Drag-and-drop + click-to-browse file upload component (non-image files).
 * Shows a file card with icon, name, size. Linear progress bar during upload.
 *
 * Props:
 *   onSuccess   fn(url)  — called with the returned Firebase URL
 *   onError     fn(err)  — optional error callback
 *   folder      string   — e.g. 'documents/reports'
 *   maxSizeMB   number   — default 20
 *   accept      string   — e.g. '.pdf,.docx,.xlsx'
 *   label       string   — optional label text
 *   disabled    boolean
 */
function FileUpload({
  onSuccess,
  onError,
  folder,
  maxSizeMB = 20,
  accept = '.pdf,.doc,.docx,.xls,.xlsx,.csv,.txt',
  label,
  disabled = false,
}) {
  const { upload, progress, status, url, fileName: uploadedFileName, error, reset } = useUpload();

  const inputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);

  // Sync success
  useEffect(() => {
    if (status === 'success' && url) {
      onSuccess?.(url);
    }
  }, [status, url, onSuccess]);

  // Sync errors
  useEffect(() => {
    if (status === 'error' && error) {
      setLocalError(error);
      onError?.(error);
    }
  }, [status, error, onError]);

  // ── Allowed MIME derivation from accept string ────────────────────────────

  const extensionToMime = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    txt: 'text/plain',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp',
    gif: 'image/gif',
  };

  const allowedTypes = accept
    .split(',')
    .map((s) => {
      s = s.trim().replace(/^\./, '');
      return extensionToMime[s] ?? s;
    })
    .filter(Boolean);

  // ── File handling ─────────────────────────────────────────────────────────

  const handleFile = useCallback(
    (file) => {
      if (!file || disabled) return;

      setLocalError(null);

      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size > maxBytes) {
        setLocalError(`File exceeds ${maxSizeMB}MB limit`);
        return;
      }

      if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
        setLocalError(
          `Only ${accept} files are allowed`
        );
        return;
      }

      setSelectedFile(file);

      upload(file, {
        endpoint: '/upload/file',
        allowedTypes,
        maxSizeMB,
        folder,
      });
    },
    [disabled, maxSizeMB, allowedTypes, accept, folder, upload]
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

  const handleInputChange = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
      e.target.value = '';
    },
    [handleFile]
  );

  // ── Remove ────────────────────────────────────────────────────────────────

  const handleRemove = useCallback(
    (e) => {
      e.stopPropagation();
      setSelectedFile(null);
      setLocalError(null);
      reset();
    },
    [reset]
  );

  // ── Retry ─────────────────────────────────────────────────────────────────

  const handleRetry = useCallback(
    (e) => {
      e.stopPropagation();
      if (!selectedFile) return;
      setLocalError(null);
      reset();
      // Give Redux a tick to reinitialise the slot before re-uploading
      setTimeout(() => handleFile(selectedFile), 0);
    },
    [selectedFile, reset, handleFile]
  );

  // ── Keyboard ──────────────────────────────────────────────────────────────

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
  const hasFile = !!selectedFile;

  const dropzoneClasses = [
    'relative flex flex-col items-center justify-center rounded-2xl border-2 p-6 transition-all duration-200 cursor-pointer select-none min-h-[120px]',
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

  const uniqueInputId = useRef(`file-upload-${crypto.randomUUID()}`).current;
  const FileIcon = selectedFile ? getFileIcon(selectedFile.name) : File;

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
        aria-label={label || 'File upload dropzone'}
        className={dropzoneClasses}
        onClick={() => !isUploading && !disabled && !hasFile && inputRef.current?.click()}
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

        {hasFile ? (
          /* ── File card ── */
          <div className="w-full flex flex-col gap-3">
            <div className="flex items-center gap-3">
              {/* File icon */}
              <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
                <FileIcon size={20} />
              </div>

              {/* Name + size */}
              <div className="flex-1 min-w-0">
                {isSuccess && url ? (
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-violet-600 dark:text-violet-400 hover:underline truncate block"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {uploadedFileName ?? selectedFile.name}
                  </a>
                ) : (
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {selectedFile.name}
                  </p>
                )}
                <p className="text-xs text-gray-400 dark:text-gray-500">
                  {formatSize(selectedFile.size)}
                </p>
              </div>

              {/* Status badge */}
              <div className="shrink-0">
                {isSuccess && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 text-xs font-semibold">
                    <CheckCircle size={12} />
                    Uploaded
                  </span>
                )}
                {hasError && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-500/10 text-red-500 text-xs font-semibold">
                    <AlertCircle size={12} />
                    Failed
                  </span>
                )}
              </div>

              {/* Remove / Retry buttons */}
              {!isUploading && (
                <div className="flex items-center gap-1">
                  {hasError && (
                    <button
                      type="button"
                      onClick={handleRetry}
                      aria-label="Retry upload"
                      className="w-7 h-7 rounded-lg text-gray-400 hover:text-violet-500 hover:bg-violet-500/10 flex items-center justify-center transition-colors duration-200"
                    >
                      <RefreshCw size={14} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleRemove}
                    aria-label="Remove file"
                    className="w-7 h-7 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/10 flex items-center justify-center transition-colors duration-200"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>

            {/* Progress bar */}
            {isUploading && (
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-xs text-gray-500">Uploading…</span>
                  <span className="text-xs font-medium text-violet-500">{progress}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Inline error message */}
            {hasError && (
              <p role="alert" className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5">
                <AlertCircle size={12} className="shrink-0" />
                {localError}
              </p>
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
              {isDragOver ? <Upload size={22} /> : <FileText size={22} />}
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                {isDragOver ? 'Drop file here' : 'Drop file or click to browse'}
              </p>
              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                {accept} · up to {maxSizeMB}MB
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Outer error (shown when no file card is visible) */}
      {!hasFile && hasError && (
        <p role="alert" className="text-xs text-red-500 dark:text-red-400 flex items-center gap-1.5 px-1">
          <AlertCircle size={12} className="shrink-0" />
          {localError}
        </p>
      )}
    </div>
  );
}

export default FileUpload;
