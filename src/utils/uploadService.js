import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * Typed error codes surfaced by uploadFile().
 * Consumers can match against these strings for specific UI messaging.
 */
export const UPLOAD_ERROR = {
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  INVALID_TYPE: 'INVALID_TYPE',
  UPLOAD_FAILED: 'UPLOAD_FAILED',
};

/**
 * uploadFile
 *
 * Validates a file client-side, then uploads it directly to Firebase Storage.
 *
 * @param {File} file  - The File object to upload.
 * @param {object} config
 * @param {string[]} config.allowedTypes  - MIME types, e.g. ['image/jpeg','image/png']
 * @param {number}   config.maxSizeMB     - Max file size in megabytes (default 5).
 * @param {Function} [config.onProgress]  - Optional (percent: number) => void callback.
 * @param {string}   [config.folder]      - Firebase storage folder path.
 * @param {AbortSignal} [config.signal]   - Optional AbortController signal to cancel.
 *
 * @returns {Promise<{url:string, fileName:string, size:number, mimeType:string}>}
 * @throws {Error} with message matching an UPLOAD_ERROR key.
 */
export async function uploadFile(file, config = {}) {
  const {
    allowedTypes = [],
    maxSizeMB = 5,
    onProgress,
    folder = 'uploads/misc',
    signal,
  } = config;

  // ── 1. Client-side validation (fail fast) ──────────────────────────────────

  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
    const friendlyTypes = allowedTypes
      .map((t) => t.split('/')[1]?.toUpperCase() ?? t)
      .join(', ');
    const err = new Error(`Only ${friendlyTypes} files are allowed`);
    err.code = UPLOAD_ERROR.INVALID_TYPE;
    throw err;
  }

  const maxBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxBytes) {
    const err = new Error(`File exceeds ${maxSizeMB}MB limit`);
    err.code = UPLOAD_ERROR.FILE_TOO_LARGE;
    throw err;
  }

  // ── 2. Build Firebase Storage Ref ──────────────────────────────────────────

  // Generate a unique file name to avoid collisions
  const uniquePrefix = Date.now() + '-' + Math.round(Math.random() * 1e9);
  const cleanFileName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
  const filePath = `${folder}/${uniquePrefix}-${cleanFileName}`;
  
  const storageRef = ref(storage, filePath);

  // ── 3. Upload to Firebase ──────────────────────────────────────────────────

  return new Promise((resolve, reject) => {
    const uploadTask = uploadBytesResumable(storageRef, file, {
      contentType: file.type,
    });

    let abortHandler = null;

    if (signal) {
      abortHandler = () => {
        uploadTask.cancel();
        const err = new Error('Upload aborted by user');
        err.name = 'AbortError';
        reject(err);
      };
      signal.addEventListener('abort', abortHandler);
    }

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (typeof onProgress === 'function') {
          const percent = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
          onProgress(percent);
        }
      },
      (error) => {
        if (signal && abortHandler) signal.removeEventListener('abort', abortHandler);
        
        // Handle Firebase errors
        if (error.code === 'storage/canceled') {
          const err = new Error('Upload aborted');
          err.name = 'AbortError';
          reject(err);
        } else {
          console.error("Firebase upload error:", error);
          const err = new Error(error.message || 'Upload failed. Please try again.');
          err.code = UPLOAD_ERROR.UPLOAD_FAILED;
          reject(err);
        }
      },
      async () => {
        if (signal && abortHandler) signal.removeEventListener('abort', abortHandler);
        
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve({
            url: downloadURL,
            fileName: cleanFileName,
            size: file.size,
            mimeType: file.type,
          });
        } catch (error) {
          console.error("Failed to get download URL:", error);
          const err = new Error('Failed to retrieve file URL.');
          err.code = UPLOAD_ERROR.UPLOAD_FAILED;
          reject(err);
        }
      }
    );
  });
}
