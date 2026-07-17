import React, { useRef, useCallback } from 'react';
import { Upload } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';

/**
 * UploadButton
 *
 * A minimal trigger-only upload variant. Opens a file picker and uploads
 * on selection. Calls onSuccess with the returned Firebase URL.
 * Best used inside form rows or tight layouts where a full dropzone is too large.
 *
 * Props:
 *   type        'image' | 'file'   — selects the correct backend endpoint + defaults
 *   config      { folder, maxSizeMB, accept }
 *   onSuccess   fn(url)
 *   onError     fn(err)            — optional
 *   children    ReactNode          — button label
 *   className   string             — additional Tailwind classes (appended, not replaced)
 *   disabled    boolean
 */
function UploadButton({
  type = 'image',
  config = {},
  onSuccess,
  onError,
  children,
  className = '',
  disabled = false,
}) {
  const { upload, status } = useUpload();
  const inputRef = useRef(null);

  const isUploading = status === 'uploading';

  const defaultAccept =
    type === 'image'
      ? 'image/jpeg,image/png,image/webp'
      : '.pdf,.doc,.docx,.xls,.xlsx,.csv';

  const defaultMaxSizeMB = type === 'image' ? 5 : 20;
  const endpoint = type === 'image' ? '/upload/image' : '/upload/file';

  const accept = config.accept ?? defaultAccept;
  const maxSizeMB = config.maxSizeMB ?? defaultMaxSizeMB;
  const folder = config.folder;

  // ── Allowed types ─────────────────────────────────────────────────────────

  const extensionToMime = {
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    csv: 'text/csv',
    txt: 'text/plain',
  };

  const allowedTypes = accept
    .split(',')
    .map((s) => {
      s = s.trim().replace(/^\./, '');
      // Already a MIME type
      if (s.includes('/')) return s;
      return extensionToMime[s] ?? s;
    })
    .filter(Boolean);

  // ── Handle file selection ─────────────────────────────────────────────────

  const handleChange = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;

      try {
        const result = await upload(file, {
          endpoint,
          allowedTypes,
          maxSizeMB,
          folder,
        });
        // upload() dispatches the thunk; success state is in Redux.
        // We still want to call onSuccess synchronously if available.
        // Because upload() returns the dispatch promise, we resolve it.
        void result; // result is the action, url lives in Redux state
      } catch {
        // Errors propagate through the hook's `error` state
      }
    },
    [upload, endpoint, allowedTypes, maxSizeMB, folder]
  );

  // ── Watch Redux status to fire parent callbacks ───────────────────────────
  // (We do this via a local ref tracking previous status)
  const prevStatus = useRef('idle');
  React.useEffect(() => {
    if (prevStatus.current !== status) {
      prevStatus.current = status;
    }
  }, [status]);

  // Simpler: expose a wrapper that awaits the thunk
  const handleClick = useCallback(() => {
    if (!disabled && !isUploading) {
      inputRef.current?.click();
    }
  }, [disabled, isUploading]);

  // Use a FileUpload-aware handler to fire onSuccess/onError
  const handleChangeWithCallbacks = useCallback(
    async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;

      const action = await upload(file, {
        endpoint,
        allowedTypes,
        maxSizeMB,
        folder,
      });

      // RTK fulfilled action carries the payload
      if (action?.payload?.url) {
        onSuccess?.(action.payload.url);
      } else if (action?.payload?.message) {
        onError?.(action.payload.message);
      }
    },
    [upload, endpoint, allowedTypes, maxSizeMB, folder, onSuccess, onError]
  );

  const uniqueId = useRef(`upload-btn-${crypto.randomUUID()}`).current;

  const baseClasses =
    'inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer';

  const defaultClasses = isUploading || disabled
    ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600 cursor-not-allowed opacity-60'
    : 'bg-violet-500 text-white shadow-sm shadow-violet-500/20 hover:bg-violet-600 hover:shadow-md hover:shadow-violet-500/30 active:scale-95';

  return (
    <>
      <input
        id={uniqueId}
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={handleChangeWithCallbacks}
        disabled={disabled || isUploading}
        aria-hidden="true"
      />
      <button
        type="button"
        aria-controls={uniqueId}
        aria-busy={isUploading}
        disabled={disabled || isUploading}
        onClick={handleClick}
        className={[baseClasses, defaultClasses, className].filter(Boolean).join(' ')}
      >
        {isUploading ? (
          <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
        ) : (
          <Upload size={16} />
        )}
        {children ?? (isUploading ? 'Uploading…' : 'Upload')}
      </button>
    </>
  );
}

export default UploadButton;
