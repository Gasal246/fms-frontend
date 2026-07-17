import React, {
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';
import { Camera, X, Check, ZoomIn, ZoomOut, RotateCw } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';
import { deleteFromFirebase } from '../../utils/firebaseStorage';

// ─── Tiny circular progress SVG ──────────────────────────────────────────────

function CircularProgress({ percent, size = 64, stroke = 4 }) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ - (circ * percent) / 100;
  return (
    <svg width={size} height={size} className="rotate-[-90deg]">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-gray-200 dark:text-gray-700"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={circ}
        strokeDashoffset={dash}
        strokeLinecap="round"
        className="text-violet-500 transition-all duration-200"
      />
    </svg>
  );
}

/**
 * AvatarUpload
 *
 * A self-contained profile-picture widget:
 *  1. User clicks / drops → FileReader preview shows immediately
 *  2. Crop panel opens (canvas-based, pure HTML5, no library needed)
 *  3. "Upload Photo" commits the cropped canvas as a Blob → backend
 *  4. Progress ring animates during upload
 *  5. On success → green check; onSuccess(url) fires
 *
 * Props:
 *   currentAvatar  string   — existing avatar URL (shows in the circle when idle)
 *   entityType     string   — 'tenant' | 'coordinator' | 'technician'
 *   entityId       string   — mongo id (used to build the Firebase folder path)
 *   entityName     string   — human name (used to build the file name)
 *   onSuccess      fn(url)  — called with the returned Firebase URL
 *   onError        fn(err)  — optional error callback
 *   disabled       boolean
 *   size           number   — avatar circle px (default 96)
 */
function AvatarUpload({
  currentAvatar,
  entityType = 'user',
  entityId,
  entityName,
  onSuccess,
  onError,
  onDiscard,       // optional: called when an uploaded photo is discarded
  committed = false, // set to true from parent when form has been submitted
  disabled = false,
  size = 96,
}) {
  const { upload, progress, status, url, error, reset } = useUpload();

  // Track the URL that was just uploaded in this session.
  // If the modal is closed without submitting, we delete this orphan.
  const uploadedUrlRef = useRef(null);
  // Track whether the parent has committed (submitted) the form.
  const committedRef = useRef(committed);

  // Keep committedRef in sync with the committed prop
  useEffect(() => { committedRef.current = committed; }, [committed]);

  // ── Phase: 'idle' | 'preview' | 'crop' | 'uploading' | 'success' | 'error'
  const [phase, setPhase] = useState('idle');

  // Raw image dataURL (from FileReader — used both for preview pip and canvas source)
  const [rawDataUrl, setRawDataUrl] = useState(null);

  // Cropped blob — created from canvas, sent to backend
  const [croppedBlob, setCroppedBlob] = useState(null);

  // Cropped preview dataURL — shown in the avatar circle after crop
  const [croppedPreview, setCroppedPreview] = useState(null);

  // Canvas crop state
  const canvasRef = useRef(null);
  const cropImageRef = useRef(null); // HTMLImageElement loaded from rawDataUrl
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [isDraggingCrop, setIsDraggingCrop] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const fileReaderRef = useRef(null);
  const inputRef = useRef(null);
  const [localError, setLocalError] = useState(null);

  const CANVAS_SIZE = 260; // crop canvas display size (px)
  const OUTPUT_SIZE = 400; // exported image size (px) — good for profile pics

  // ── Sync Redux upload state → local phase ────────────────────────────────

  useEffect(() => {
    if (status === 'uploading') setPhase('uploading');
    if (status === 'success' && url) {
      setPhase('success');
      uploadedUrlRef.current = url;   // remember the URL we just uploaded
      committedRef.current = false;   // reset — not yet saved to DB
      onSuccess?.(url);
    }
    if (status === 'error' && error) {
      setPhase('error');
      setLocalError(error);
      onError?.(error);
    }
  }, [status, url, error, onSuccess, onError]);

  // ── Cleanup on unmount — delete orphaned upload if not committed ──────────

  useEffect(() => {
    return () => {
      // Abort any in-progress FileReader
      if (fileReaderRef.current) fileReaderRef.current.abort();
      // Delete orphaned upload if the form was never submitted
      const orphan = uploadedUrlRef.current;
      if (orphan && !committedRef.current && orphan !== currentAvatar) {
        deleteFromFirebase(orphan);
        onDiscard?.(orphan);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── File selection handler ────────────────────────────────────────────────

  const handleFile = useCallback((file) => {
    if (!file || disabled) return;
    setLocalError(null);

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setLocalError('Only JPEG, PNG, or WEBP images are allowed.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setLocalError('Image must be under 10MB.');
      return;
    }

    setCroppedBlob(file);

    const reader = new FileReader();
    fileReaderRef.current = reader;
    reader.onload = (e) => {
      setRawDataUrl(e.target.result);
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setPhase('preview');
    };
    reader.readAsDataURL(file);
  }, [disabled]);

  const handleInputChange = useCallback((e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) handleFile(file);
  }, [handleFile]);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }, [handleFile]);

  // ── Open crop panel from preview ──────────────────────────────────────────

  const openCrop = useCallback(() => {
    if (!rawDataUrl) return;
    const img = new Image();
    img.onload = () => {
      cropImageRef.current = img;
      setPhase('crop');
    };
    img.src = rawDataUrl;
  }, [rawDataUrl]);

  // ── Draw canvas crop ──────────────────────────────────────────────────────

  const drawCrop = useCallback(() => {
    const canvas = canvasRef.current;
    const img = cropImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    canvas.width = CANVAS_SIZE;
    canvas.height = CANVAS_SIZE;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Clip to circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();

    // Draw image centered + zoomed + offset
    const scale = (CANVAS_SIZE / Math.min(img.naturalWidth, img.naturalHeight)) * cropZoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const x = (CANVAS_SIZE - drawW) / 2 + cropOffset.x;
    const y = (CANVAS_SIZE - drawH) / 2 + cropOffset.y;

    ctx.drawImage(img, x, y, drawW, drawH);
    ctx.restore();

    // Overlay ring
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(CANVAS_SIZE / 2, CANVAS_SIZE / 2, CANVAS_SIZE / 2 - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }, [cropZoom, cropOffset]);

  useEffect(() => {
    if (phase === 'crop') drawCrop();
  }, [phase, drawCrop]);

  // ── Drag-to-pan inside crop ───────────────────────────────────────────────

  const onCropMouseDown = useCallback((e) => {
    setIsDraggingCrop(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      ox: cropOffset.x,
      oy: cropOffset.y,
    };
    e.preventDefault();
  }, [cropOffset]);

  const onCropMouseMove = useCallback((e) => {
    if (!isDraggingCrop) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setCropOffset({ x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy });
  }, [isDraggingCrop]);

  const onCropMouseUp = useCallback(() => {
    setIsDraggingCrop(false);
  }, []);

  // Touch equivalents
  const onCropTouchStart = useCallback((e) => {
    const t = e.touches[0];
    setIsDraggingCrop(true);
    dragStartRef.current = { x: t.clientX, y: t.clientY, ox: cropOffset.x, oy: cropOffset.y };
  }, [cropOffset]);

  const onCropTouchMove = useCallback((e) => {
    if (!isDraggingCrop) return;
    const t = e.touches[0];
    const dx = t.clientX - dragStartRef.current.x;
    const dy = t.clientY - dragStartRef.current.y;
    setCropOffset({ x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy });
  }, [isDraggingCrop]);

  // ── Export cropped image as Blob ─────────────────────────────────────────

  const exportCrop = useCallback(() => {
    const img = cropImageRef.current;
    if (!img) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = OUTPUT_SIZE;
    offscreen.height = OUTPUT_SIZE;
    const ctx = offscreen.getContext('2d');

    // Mirror the on-screen crop math but at OUTPUT_SIZE resolution
    const scale = (OUTPUT_SIZE / Math.min(img.naturalWidth, img.naturalHeight)) * cropZoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;
    const ratio = OUTPUT_SIZE / CANVAS_SIZE;
    const x = (OUTPUT_SIZE - drawW) / 2 + cropOffset.x * ratio;
    const y = (OUTPUT_SIZE - drawH) / 2 + cropOffset.y * ratio;

    ctx.save();
    ctx.beginPath();
    ctx.arc(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2, OUTPUT_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, x, y, drawW, drawH);
    ctx.restore();

    offscreen.toBlob((blob) => {
      if (!blob) return;
      setCroppedBlob(blob);
      // Local preview
      const reader = new FileReader();
      reader.onload = (e) => setCroppedPreview(e.target.result);
      reader.readAsDataURL(blob);
      setPhase('preview');
    }, 'image/jpeg', 0.92);
  }, [cropZoom, cropOffset]);

  // ── Upload the cropped blob ──────────────────────────────────────────────

  const handleUpload = useCallback(async () => {
    if (!croppedBlob) return;

    // Build a clean file name:  e.g. "john_doe_profile.jpg" or "tenant_<id>_profile.jpg"
    const safeName = entityName
      ? entityName.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '').slice(0, 40)
      : entityId ?? 'user';

    const mimeType = croppedBlob.type || 'image/jpeg';
    const ext = mimeType.split('/')[1] || 'jpg';
    const cleanExt = ext === 'jpeg' ? 'jpg' : ext;
    const fileName = `${safeName}_profile.${cleanExt}`;

    // Build Firebase folder path:  fms/<entityType>s/<entityId>/profilepic/
    const folder = entityId
      ? `fms/${entityType}s/${entityId}/profilepic`
      : `fms/${entityType}s/unregistered/profilepic`;

    // Convert blob → File so uploadService can read name / type
    const file = new File([croppedBlob], fileName, { type: mimeType });

    await upload(file, {
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxSizeMB: 10,
      folder,
    });
  }, [croppedBlob, entityType, entityId, entityName, upload]);

  // ── Reset everything ─────────────────────────────────────────────────────

  const handleReset = useCallback((e) => {
    e?.stopPropagation();
    setPhase('idle');
    setRawDataUrl(null);
    setCroppedBlob(null);
    setCroppedPreview(null);
    setLocalError(null);
    setCropZoom(1);
    setCropOffset({ x: 0, y: 0 });
    if (fileReaderRef.current) fileReaderRef.current.abort();
    reset();
  }, [reset]);

  // ── Rotate shortcut (shifts image 90° by adjusting canvas) ───────────────
  const handleRotate = useCallback(() => {
    const img = cropImageRef.current;
    if (!img) return;
    // Redraw rotated: swap width/height in a temp canvas then update src
    const temp = document.createElement('canvas');
    temp.width = img.naturalHeight;
    temp.height = img.naturalWidth;
    const ctx = temp.getContext('2d');
    ctx.translate(temp.width / 2, temp.height / 2);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
    temp.toBlob((blob) => {
      const url = URL.createObjectURL(blob);
      const newImg = new Image();
      newImg.onload = () => {
        cropImageRef.current = newImg;
        setCropOffset({ x: 0, y: 0 });
        drawCrop();
      };
      newImg.src = url;
    });
  }, [drawCrop]);

  const uniqueId = useRef(`avatar-upload-${crypto.randomUUID()}`).current;

  // ── Display avatar URL (final firebase, or local cropped preview, or raw, or default) ──
  const displaySrc =
    phase === 'success' ? url :
      croppedPreview ? croppedPreview :
        rawDataUrl ? rawDataUrl :
          currentAvatar ?? null;

  const [imageError, setImageError] = useState(false);

  // Reset image error state if the source changes
  useEffect(() => {
    setImageError(false);
  }, [displaySrc]);

  return (
    <div className="flex flex-col items-center gap-4">

      {/* ── Avatar circle + camera button ── */}
      <div className="relative">
        {/* Precise circular progress ring — sized to match avatar + small margin */}
        {phase === 'uploading' && (
          <div
            className="absolute z-10 pointer-events-none"
            style={{
              width: size + 10,
              height: size + 10,
              top: -5,
              left: -5,
            }}
          >
            <CircularProgress percent={progress} size={size + 10} stroke={3} />
          </div>
        )}

        {/* Avatar circle */}
        <div
          className={[
            'rounded-full overflow-hidden flex items-center justify-center border-2 transition-all duration-200',
            phase === 'success'
              ? 'border-green-400 shadow-lg shadow-green-500/20'
              : phase === 'error'
                ? 'border-red-400'
                : 'border-gray-200 dark:border-gray-700',
          ].join(' ')}
          style={{ width: size, height: size }}
        >
          {displaySrc && !imageError ? (
            <img
              src={displaySrc}
              alt="Profile photo"
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full bg-violet-500/10 flex items-center justify-center">
              <Camera size={size * 0.32} className="text-violet-400" />
            </div>
          )}
        </div>

        {/* Success badge */}
        {phase === 'success' && (
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shadow-md shadow-green-500/30 border-2 border-white dark:border-gray-900">
            <Check size={12} className="text-white" />
          </div>
        )}

        {/* Camera button (not during upload/success) */}
        {phase !== 'uploading' && phase !== 'success' && (
          <>
            <input
              id={uniqueId}
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={handleInputChange}
              disabled={disabled}
              aria-label="Upload profile photo"
            />
            <label
              htmlFor={uniqueId}
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-violet-500 hover:bg-violet-600 border-2 border-white dark:border-gray-900 text-white flex items-center justify-center cursor-pointer shadow-md shadow-violet-500/30 transition-all duration-200 hover:scale-110 active:scale-95"
              title="Change photo"
            >
              <Camera size={13} />
            </label>
          </>
        )}

        {/* Remove button (when a photo is selected, not uploading/success) */}
        {(phase === 'preview' || phase === 'error') && (
          <button
            type="button"
            onClick={handleReset}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-gray-700 dark:bg-gray-900 text-white flex items-center justify-center hover:bg-red-500 transition-colors duration-200 border border-gray-600"
            aria-label="Remove photo"
          >
            <X size={10} />
          </button>
        )}
      </div>

      {/* ── Preview + action buttons ── */}
      {phase === 'preview' && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCrop}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors duration-200 border border-gray-200 dark:border-gray-700"
          >
            Crop &amp; Adjust
          </button>
          <button
            type="button"
            onClick={handleUpload}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors duration-200 shadow-sm shadow-violet-500/20"
          >
            Upload Photo
          </button>
        </div>
      )}

      {/* ── Error message ── */}
      {(phase === 'error' || localError) && (
        <p role="alert" className="text-xs text-red-500 dark:text-red-400 text-center max-w-[200px]">
          {localError}
        </p>
      )}

      {/* ── Upload progress label ── */}
      {phase === 'uploading' && (
        <p className="text-xs text-violet-500 font-medium">Uploading… {progress}%</p>
      )}

      {/* ── Success label ── */}
      {phase === 'success' && (
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-green-600 dark:text-green-400">Uploaded</span>
          <button
            type="button"
            onClick={handleReset}
            className="text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors underline"
          >
            Change
          </button>
        </div>
      )}

      {/* ══ CROP PANEL ═════════════════════════════════════════════════════════ */}
      {phase === 'crop' && (
        <div className="flex flex-col items-center gap-4 w-full">
          {/* Crop canvas */}
          <div className="relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-lg">
            <canvas
              ref={canvasRef}
              width={CANVAS_SIZE}
              height={CANVAS_SIZE}
              className="cursor-grab active:cursor-grabbing touch-none select-none"
              onMouseDown={onCropMouseDown}
              onMouseMove={onCropMouseMove}
              onMouseUp={onCropMouseUp}
              onMouseLeave={onCropMouseUp}
              onTouchStart={onCropTouchStart}
              onTouchMove={onCropTouchMove}
              onTouchEnd={() => setIsDraggingCrop(false)}
              style={{ width: CANVAS_SIZE, height: CANVAS_SIZE }}
            />
            <p className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-white/60 select-none pointer-events-none">
              Drag to reposition
            </p>
          </div>

          {/* Controls row */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCropZoom((z) => Math.max(0.5, z - 0.1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Zoom out"
            >
              <ZoomOut size={14} />
            </button>

            {/* Zoom slider */}
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.05"
              value={cropZoom}
              onChange={(e) => setCropZoom(Number(e.target.value))}
              className="w-28 accent-violet-500"
              aria-label="Zoom level"
            />

            <button
              type="button"
              onClick={() => setCropZoom((z) => Math.min(3, z + 0.1))}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Zoom in"
            >
              <ZoomIn size={14} />
            </button>

            <button
              type="button"
              onClick={handleRotate}
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Rotate 90°"
            >
              <RotateCw size={14} />
            </button>
          </div>

          {/* Confirm / Cancel */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPhase('preview')}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={exportCrop}
              className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-violet-500 hover:bg-violet-600 text-white transition-colors shadow-sm shadow-violet-500/20"
            >
              Apply Crop
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AvatarUpload;
