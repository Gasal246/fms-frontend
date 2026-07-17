import { useRef, useCallback, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from './reduxHooks';
import {
  uploadFileThunk,
  initUpload,
  resetUpload,
  selectUploadById,
} from '../store/slices/uploadSlice';

/**
 * useUpload
 *
 * Wraps the Redux uploadFileThunk with a stable, per-hook uploadId.
 *
 * Returns:
 *   upload   – async fn(file, config) that kicks off the thunk
 *   progress – 0-100
 *   status   – 'idle' | 'uploading' | 'success' | 'error'
 *   url      – Firebase URL on success, null otherwise
 *   fileName – uploaded file name on success
 *   error    – error string on failure
 *   reset    – clears this hook's Redux slot
 */
export function useUpload() {
  const dispatch = useAppDispatch();

  // Stable ID per hook instance — never changes across renders
  const uploadIdRef = useRef(crypto.randomUUID());
  const uploadId = uploadIdRef.current;

  // AbortController so we can cancel if the component unmounts mid-upload
  const abortControllerRef = useRef(null);

  // Select only this hook's upload slot from Redux
  const uploadState = useAppSelector((state) => selectUploadById(state, uploadId));

  const status = uploadState?.status ?? 'idle';
  const progress = uploadState?.progress ?? 0;
  const url = uploadState?.url ?? null;
  const fileName = uploadState?.fileName ?? null;
  const error = uploadState?.error ?? null;

  // Initialise the Redux slot once on mount
  useEffect(() => {
    dispatch(initUpload({ uploadId }));

    // On unmount: abort any in-flight request, clean up Redux state
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      dispatch(resetUpload({ uploadId }));
    };
  }, [dispatch, uploadId]);

  /**
   * upload(file, config)
   *
   * @param {File}   file
   * @param {object} config  - Same shape as uploadFile() config minus signal/onProgress
   *                           (both are managed internally by this hook).
   */
  const upload = useCallback(
    async (file, config = {}) => {
      if (!file) return;

      // Create a fresh AbortController for this request
      abortControllerRef.current = new AbortController();

      await dispatch(
        uploadFileThunk({
          uploadId,
          file,
          config: {
            ...config,
            signal: abortControllerRef.current.signal,
          },
        })
      );
    },
    [dispatch, uploadId]
  );

  /**
   * reset()
   *
   * Cancels any ongoing upload and resets this hook's state back to idle.
   */
  const reset = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    dispatch(resetUpload({ uploadId }));
    dispatch(initUpload({ uploadId }));
  }, [dispatch, uploadId]);

  return { upload, progress, status, url, fileName, error, reset };
}
