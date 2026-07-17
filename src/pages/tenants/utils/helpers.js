/**
 * Shared utility helpers for Tenant components.
 */

/**
 * Copy text to clipboard and show a brief toast notification.
 */
export function copyToClipboard(text) {
    if (!text) return; // guard against null/undefined
    navigator.clipboard.writeText(text).catch(() => { });
    const el = document.createElement('div');
    el.innerText = '✓ Copied!';
    el.className =
        'fixed bottom-4 right-4 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 px-4 py-2 rounded-lg text-xs font-semibold z-[10] shadow-lg opacity-0 transition-opacity';
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.opacity = '1'; });
    setTimeout(() => {
        el.style.opacity = '0';
        setTimeout(() => el.remove(), 300);
    }, 1500);
}

/**
 * Build a Gmail compose URL with a pre-filled "to" field.
 */
export function gmailComposeUrl(email) {
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
}
