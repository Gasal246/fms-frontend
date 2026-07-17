import React, { useRef, useState, useCallback, useEffect, useMemo } from 'react';
import {
  Upload,
  X,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  FileText,
  FileImage,
  File,
  Download,
  Calendar,
  User,
  ShieldCheck,
  Ban,
  Clock,
  Loader2
} from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';
import SingleDatePicker from '../SingleDatePicker';

function getFileIcon(urlOrName) {
  const name = (urlOrName || '').split('?')[0];
  const ext = name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext)) return FileImage;
  if (ext === 'pdf') return FileText;
  return File;
}

export function getFileName(url) {
  if (!url) return '';
  const decoded = decodeURIComponent(url);
  const baseName = decoded.split('/').pop()?.split('?')[0] || '';
  // Strip out timestamp prefix if added by upload service
  return baseName.replace(/^\d+-\d+-/, '');
}

function formatSize(bytes) {
  if (!bytes) return 'N/A';
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const getStatusBadgeCls = (vStatus) => {
  const s = vStatus || 'Pending';
  switch (s) {
    case 'Verified':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20';
    case 'Rejected':
      return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20';
    case 'Expired':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20';
    case 'Replaced':
      return 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700';
    default:
      return 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-400 dark:border-violet-500/20';
  }
};

/**
 * DocumentUploader
 *
 * Premium uploader component for compliance documents.
 * Supports image/PDF previews, file download, replace, remove, and metadata.
 */
function DocumentUploader({
  value,
  onChange,
  onRemove,
  label,
  maxSizeMB = 5,
  accept = '.pdf,.jpg,.jpeg,.png,.webp',
  folder = 'tenant_compliance',
  expiryDate,
  onExpiryDateChange,
  showExpiry = true,
  disabled = false,
  meta = {},
  isAdmin = false,
  onStatusOverride,
  fileId
}) {
  const { upload, progress, status, url, fileName, error, reset } = useUpload();
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [localError, setLocalError] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);

  const lastCalledUrlRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const metaRef = useRef(meta);

  useEffect(() => {
    onChangeRef.current = onChange;
    metaRef.current = meta;
  });

  // Sync upload success
  useEffect(() => {
    if (status === 'success' && url) {
      if (lastCalledUrlRef.current !== url) {
        lastCalledUrlRef.current = url;
        onChangeRef.current?.(url, {
          file_name: fileName || getFileName(url),
          upload_date: new Date().toISOString(),
          uploaded_by: metaRef.current?.uploaded_by || 'Current User',
          verification_status: 'Pending'
        });
      }
    } else if (status === 'idle' || !url) {
      lastCalledUrlRef.current = null;
    }
  }, [status, url, fileName]);

  // Sync upload errors
  useEffect(() => {
    if (status === 'error' && error) {
      setLocalError(error);
    }
  }, [status, error]);

  const extensionToMime = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    webp: 'image/webp'
  };

  const allowedTypes = useMemo(() => {
    return accept
      .split(',')
      .map((s) => {
        const ext = s.trim().replace(/^\./, '');
        return extensionToMime[ext] ?? ext;
      })
      .filter(Boolean);
  }, [accept]);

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
        setLocalError(`Only ${accept} files are allowed`);
        return;
      }

      setSelectedFile(file);
      upload(file, {
        endpoint: '/upload/file',
        allowedTypes,
        maxSizeMB,
        folder
      });
    },
    [disabled, maxSizeMB, allowedTypes, accept, folder, upload]
  );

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

  const handleRemove = useCallback(
    (e) => {
      e.stopPropagation();
      setSelectedFile(null);
      setLocalError(null);
      reset();
      onRemove?.();
    },
    [reset, onRemove]
  );

  const handleRetry = useCallback(
    (e) => {
      e.stopPropagation();
      if (!selectedFile) return;
      setLocalError(null);
      reset();
      setTimeout(() => handleFile(selectedFile), 0);
    },
    [selectedFile, reset, handleFile]
  );

  const handleVerify = async () => {
    setIsVerifying(true);
    try {
      await onStatusOverride?.('Verified');
    } finally {
      setIsVerifying(false);
      setShowRejectInput(false);
    }
  };

  const handleRejectSubmit = async () => {
    if (!rejectReason.trim()) return;
    setIsRejecting(true);
    try {
      await onStatusOverride?.('Rejected', rejectReason.trim());
      setRejectReason('');
    } finally {
      setIsRejecting(false);
      setShowRejectInput(false);
    }
  };

  const isUploading = status === 'uploading';
  const hasError = !!localError;
  const hasFile = !!value;
  const FileIcon = getFileIcon(value);

  const dropzoneClasses = [
    'relative flex flex-col items-center justify-center rounded-2xl border-2 p-6 transition-all duration-200 cursor-pointer select-none min-h-[120px]',
    isUploading || disabled ? 'pointer-events-none opacity-60' : '',
    hasError
      ? 'border-red-400 bg-red-50 dark:bg-red-500/5'
      : isDragOver
      ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/10 border-solid scale-[1.01]'
      : 'border-gray-300 dark:border-gray-700 border-dashed bg-gray-50 dark:bg-gray-800/40 hover:border-violet-400 dark:hover:border-violet-500',
  ]
    .filter(Boolean)
    .join(' ');

  const isPDF = value?.split('?')[0]?.toLowerCase().endsWith('.pdf');
  const isImage = /\.(jpg|jpeg|png|webp|gif)/i.test(value?.split('?')[0]);

  return (
    <div className="w-full space-y-3">
      {label && (
        <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {label}
        </label>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleInputChange}
        disabled={disabled || isUploading}
      />

      {hasFile ? (
        /* ── File Details & Preview Card ── */
        <div className="db-glass-card relative overflow-hidden p-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border border-gray-200/80 dark:border-gray-700/60 rounded-2xl shadow-sm">
          
          {/* Loading Overlay */}
          {isUploading && (
            <div className="absolute inset-0 z-10 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex flex-col items-center justify-center px-6">
              <div className="w-full max-w-sm space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 dark:text-gray-300 font-medium animate-pulse flex items-center gap-1.5">
                    <Clock size={12} className="animate-spin text-violet-500" />
                    Uploading replacement...
                  </span>
                  <span className="text-violet-500 font-bold">{progress}%</span>
                </div>
                <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 min-w-0 w-full">
            {/* Preview Area */}
            <div className="w-16 h-16 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center shrink-0 overflow-hidden relative group">
              {isImage ? (
                <img src={value} alt="Preview" className="w-full h-full object-cover" />
              ) : isPDF ? (
                <FileText size={28} className="text-red-500" />
              ) : (
                <FileIcon size={28} className="text-violet-500" />
              )}
              {/* Overlay link to expand */}
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[10px] font-bold transition-opacity"
              >
                VIEW
              </a>
            </div>

            {/* Info details */}
            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate max-w-[200px]" title={meta.file_name || getFileName(value)}>
                  {meta.file_name || getFileName(value)}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getStatusBadgeCls(meta.verification_status)}`}>
                  {meta.verification_status || 'Pending'}
                </span>
              </div>

              {/* Upload Meta */}
              <div className="flex flex-col gap-1 text-[11px] text-gray-400 dark:text-gray-500">
                <div className="flex items-center gap-1">
                  <User size={11} className="shrink-0" />
                  <span>Uploaded by {meta.uploaded_by || 'System'} on {meta.upload_date ? new Date(meta.upload_date).toLocaleDateString() : 'N/A'}</span>
                </div>
                {meta.verification_status === 'Rejected' && meta.rejection_reason && (
                  <div className="text-red-500 dark:text-red-400 font-medium">
                    Reason: {meta.rejection_reason}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right hand controls (Expiry date picker, download, replace, remove) */}
          <div className="flex flex-col sm:items-end gap-3 w-full sm:w-auto shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 dark:border-gray-800">
            {showExpiry && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <Calendar size={13} className="text-gray-400" />
                <span className="text-xs text-gray-400 whitespace-nowrap">Expiry:</span>
                <SingleDatePicker
                  date={expiryDate ? expiryDate.split('T')[0] : ''}
                  setDate={onExpiryDateChange}
                  placeholder="Expiry date"
                  className="min-w-[120px]"
                  side="top"
                />
              </div>
            )}

            <div className="flex items-center gap-2 self-end">
              {/* Download link */}
              {(() => {
                const downloadUrl = fileId
                  ? `${import.meta.env.VITE_API_BASE_URL || ''}/tenant/document-files/${fileId}/download`
                  : value;
                return (
                  <a
                    href={downloadUrl}
                    download={meta.file_name || getFileName(value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Download file"
                    className="w-8 h-8 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 dark:bg-gray-800 dark:border-gray-700 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 flex items-center justify-center transition-all hover:scale-105"
                  >
                    <Download size={14} />
                  </a>
                );
              })()}

              {/* Replace input trigger */}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={disabled}
                className="px-3 py-1.5 rounded-xl border border-violet-200 dark:border-violet-500/20 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-600 text-violet-600 dark:text-violet-400 hover:text-white text-xs font-bold transition-all active:scale-95 shadow-sm"
              >
                Replace
              </button>

            </div>

            {/* Admin Override Controls */}
            {isAdmin && meta.verification_status !== 'Verified' && (
              <div className="flex items-center gap-2 self-end pt-1">
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isVerifying || isRejecting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20 hover:bg-emerald-600 text-emerald-600 dark:text-emerald-400 hover:text-white text-xs font-bold transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
                >
                  {isVerifying ? <Loader2 size={13} className="animate-spin" /> : <ShieldCheck size={13} />}
                  Verify
                </button>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(!showRejectInput)}
                  disabled={isVerifying || isRejecting}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-white text-xs font-bold transition-all active:scale-95 shadow-sm disabled:opacity-50 disabled:pointer-events-none"
                >
                  <Ban size={13} />
                  Reject
                </button>
              </div>
            )}

            {showRejectInput && (
              <div className="w-full sm:w-64 space-y-2 mt-2 bg-gray-50 dark:bg-gray-800 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700">
                <textarea
                  className="form-textarea w-full text-xs"
                  placeholder="Enter rejection reason..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={2}
                />
                <div className="flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowRejectInput(false)}
                    className="px-2.5 py-1 text-[10px] font-bold bg-white dark:bg-gray-700 border text-gray-500 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleRejectSubmit}
                    disabled={!rejectReason.trim() || isRejecting}
                    className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold bg-red-500 text-white rounded-lg disabled:opacity-50"
                  >
                    {isRejecting && <Loader2 size={10} className="animate-spin" />}
                    Submit
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* ── Empty upload zone ── */
        <div
          role="button"
          tabIndex={disabled || isUploading ? -1 : 0}
          className={dropzoneClasses}
          onClick={() => !isUploading && !disabled && inputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          {isUploading ? (
            /* Upload progress display */
            <div className="w-full max-w-xs space-y-2 py-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-400 font-medium animate-pulse flex items-center gap-1.5">
                  <Clock size={12} className="animate-spin text-violet-500" />
                  Uploading file...
                </span>
                <span className="text-violet-500 font-bold">{progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-violet-500 rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          ) : (
            /* Dropzone visuals */
            <div className="flex flex-col items-center gap-3 py-1">
              <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-400 dark:text-gray-500 flex items-center justify-center group-hover:bg-violet-500/10 group-hover:text-violet-500 transition-colors">
                <Upload size={18} />
              </div>
              <div className="text-center">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                  {isDragOver ? 'Drop file here' : 'Drop document or click to browse'}
                </p>
                <p className="mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                  {accept.toUpperCase()} · max {maxSizeMB}MB
                </p>
              </div>
            </div>
          )}

        </div>
      )}

      {hasError && (
        <div className="px-1 py-0.5 text-[11px] text-red-500 dark:text-red-400 flex items-center gap-1.5 font-medium animate-in fade-in duration-200">
          <AlertCircle size={12} className="shrink-0" />
          {localError}
        </div>
      )}
    </div>
  );
}

export default DocumentUploader;
