import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { uploadFile, UPLOAD_ERROR } from '../../utils/uploadService';

// ─────────────────────────────────────────────────────────────────────────────
// Async thunk
// ─────────────────────────────────────────────────────────────────────────────

/**
 * uploadFileThunk
 *
 * Usage:
 *   dispatch(uploadFileThunk({ uploadId, file, config }))
 *
 * The thunk dispatches setProgress actions mid-flight so the UI can show
 * a live progress bar without waiting for the promise to resolve.
 */
export const uploadFileThunk = createAsyncThunk(
  'upload/uploadFile',
  async ({ uploadId, file, config }, { dispatch, rejectWithValue }) => {
    try {
      // Wire the service's onProgress callback → Redux progress action
      const configWithProgress = {
        ...config,
        onProgress: (percent) => {
          dispatch(setProgress({ uploadId, progress: percent }));
        },
      };

      const result = await uploadFile(file, configWithProgress);

      // Return uploadId alongside result so the fulfilled reducer knows which
      // slot to update (action.meta.arg won't be serializable with AbortController).
      return { uploadId, ...result };
    } catch (error) {
      if (error.name === 'CanceledError' || error.name === 'AbortError') {
        return rejectWithValue({ uploadId, message: 'Upload cancelled.' });
      }
      return rejectWithValue({
        uploadId,
        message: error.message || 'Upload failed.',
        code: error.code ?? UPLOAD_ERROR.UPLOAD_FAILED,
      });
    }
  }
);

// ─────────────────────────────────────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────────────────────────────────────

const initialUploadState = {
  status: 'idle',   // 'idle' | 'uploading' | 'success' | 'error'
  progress: 0,
  url: null,
  fileName: null,
  error: null,
};

const uploadSlice = createSlice({
  name: 'upload',
  initialState: {
    uploads: {},
    // Shape: { [uploadId]: { status, progress, url, fileName, error } }
  },
  reducers: {
    /** Initialise a slot so the hook can read progress before the thunk starts */
    initUpload: (state, action) => {
      const { uploadId } = action.payload;
      state.uploads[uploadId] = { ...initialUploadState };
    },

    /** Mid-flight progress update dispatched directly from the thunk */
    setProgress: (state, action) => {
      const { uploadId, progress } = action.payload;
      if (state.uploads[uploadId]) {
        state.uploads[uploadId].progress = progress;
        state.uploads[uploadId].status = 'uploading';
      }
    },

    /** Wipe one upload slot (called on unmount or user reset) */
    resetUpload: (state, action) => {
      const { uploadId } = action.payload;
      delete state.uploads[uploadId];
    },
  },
  extraReducers: (builder) => {
    builder
      // Pending — mark as uploading
      .addCase(uploadFileThunk.pending, (state, action) => {
        const { uploadId } = action.meta.arg;
        if (!state.uploads[uploadId]) {
          state.uploads[uploadId] = { ...initialUploadState };
        }
        state.uploads[uploadId].status = 'uploading';
        state.uploads[uploadId].error = null;
      })

      // Fulfilled — store result
      .addCase(uploadFileThunk.fulfilled, (state, action) => {
        const { uploadId, url, fileName } = action.payload;
        if (state.uploads[uploadId]) {
          state.uploads[uploadId].status = 'success';
          state.uploads[uploadId].progress = 100;
          state.uploads[uploadId].url = url;
          state.uploads[uploadId].fileName = fileName;
          state.uploads[uploadId].error = null;
        }
      })

      // Rejected — store error message
      .addCase(uploadFileThunk.rejected, (state, action) => {
        const { uploadId, message } = action.payload ?? {};
        if (uploadId && state.uploads[uploadId]) {
          state.uploads[uploadId].status = 'error';
          state.uploads[uploadId].error = message ?? 'Upload failed.';
        }
      });
  },
});

export const { initUpload, setProgress, resetUpload } = uploadSlice.actions;

// ─────────────────────────────────────────────────────────────────────────────
// Selectors
// ─────────────────────────────────────────────────────────────────────────────

export const selectUploadById = (state, id) =>
  state.upload.uploads[id] ?? null;

export const selectUploadProgress = (state, id) =>
  state.upload.uploads[id]?.progress ?? 0;

export const selectUploadUrl = (state, id) =>
  state.upload.uploads[id]?.url ?? null;

export default uploadSlice.reducer;
