import { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

const STATUS_COLORS = {
    'Active':           'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 ring-1 ring-emerald-200 dark:ring-emerald-500/30',
    'Draft':            'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 ring-1 ring-gray-200 dark:ring-gray-600',
    'Pending Approval': 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400 ring-1 ring-amber-200 dark:ring-amber-500/30',
    'Approved':         'bg-cyan-50 text-cyan-600 dark:bg-cyan-500/10 dark:text-cyan-400 ring-1 ring-cyan-200 dark:ring-cyan-500/30',
    'Expiring Soon':    'bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400 ring-1 ring-orange-200 dark:ring-orange-500/30',
    'Expired':          'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 ring-1 ring-rose-200 dark:ring-rose-500/30',
    'Suspended':        'bg-yellow-50 text-yellow-600 dark:bg-yellow-500/10 dark:text-yellow-400 ring-1 ring-yellow-200 dark:ring-yellow-500/30',
    'Terminated':       'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 ring-1 ring-rose-200 dark:ring-rose-500/30',
};

/**
 * A badge-style status picker that renders its dropdown via a React portal
 * so it is never clipped by table overflow:hidden containers.
 */
export default function StatusBadgeDropdown({ status, options, onChange }) {
    const [open, setOpen] = useState(false);
    const [pos, setPos]   = useState({ top: 0, left: 0, width: 0 });
    const triggerRef = useRef(null);
    const menuRef    = useRef(null);

    // Position the portal dropdown below the trigger button
    const openMenu = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        setPos({
            top:   rect.bottom + window.scrollY + 4,
            left:  rect.left   + window.scrollX,
            width: Math.max(rect.width, 140),
        });
        setOpen(true);
    };

    // Close on outside click
    useEffect(() => {
        if (!open) return;
        const handler = (e) => {
            if (
                menuRef.current && !menuRef.current.contains(e.target) &&
                triggerRef.current && !triggerRef.current.contains(e.target)
            ) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, [open]);

    // Close on Escape
    useEffect(() => {
        if (!open) return;
        const handler = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.addEventListener('keydown', handler);
        return () => document.removeEventListener('keydown', handler);
    }, [open]);

    const badgeClass = STATUS_COLORS[status] || 'bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400 ring-1 ring-violet-200 dark:ring-violet-500/30';

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onClick={open ? () => setOpen(false) : openMenu}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer hover:opacity-85 transition-opacity whitespace-nowrap ${badgeClass}`}
            >
                {status}
                <svg className="shrink-0 fill-current opacity-60" width="9" height="6" viewBox="0 0 11 7">
                    <path d="M5.4 6.8L0 1.4 1.4 0l4 4 4-4 1.4 1.4z" />
                </svg>
            </button>

            {open && createPortal(
                <div
                    ref={menuRef}
                    style={{ position: 'absolute', top: pos.top, left: pos.left, minWidth: pos.width, zIndex: 9999 }}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl py-1 overflow-hidden"
                >
                    {options.map((opt) => {
                        const isCurrent = opt === status;
                        const optBadge  = STATUS_COLORS[opt] || '';
                        return (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => { setOpen(false); if (!isCurrent) onChange(opt); }}
                                className={`flex items-center gap-2.5 w-full px-3 py-2 text-xs font-semibold text-left transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/40 ${isCurrent ? 'opacity-50 cursor-default' : 'cursor-pointer'}`}
                            >
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${optBadge}`}>
                                    {opt}
                                </span>
                                {isCurrent && (
                                    <svg className="ml-auto shrink-0 fill-current text-violet-500" width="11" height="9" viewBox="0 0 12 9">
                                        <path d="M10.28.28L3.989 6.575 1.695 4.28A1 1 0 00.28 5.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28.28z" />
                                    </svg>
                                )}
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </>
    );
}
