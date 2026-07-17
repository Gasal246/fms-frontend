import { ref, deleteObject } from 'firebase/storage';
import { storage } from '../config/firebase';

/**
 * deleteFromFirebase
 *
 * Deletes a file from Firebase Storage by its download URL.
 * Safe to call with non-Firebase URLs (e.g. ui-avatars.com) — will no-op.
 *
 * @param {string} url - Firebase Storage download URL
 * @returns {Promise<void>}
 */
export async function deleteFromFirebase(url) {
  if (!url) return;

  // Only process Firebase Storage URLs
  if (
    !url.includes('firebasestorage.googleapis.com') &&
    !url.includes('storage.googleapis.com')
  ) {
    return;
  }

  try {
    // Firebase download URLs contain the path encoded as a query param or path segment
    // Format: https://firebasestorage.googleapis.com/v0/b/<bucket>/o/<encoded-path>?...
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch (error) {
    // Silently ignore — file may already be deleted or not exist
    console.warn('[deleteFromFirebase] Could not delete file:', url, error?.code);
  }
}
