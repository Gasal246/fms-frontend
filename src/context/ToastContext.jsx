import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Loader2 } from 'lucide-react';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within a ToastProvider');
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    const toast = useCallback((message, options = {}) => {
        const id = Math.random().toString(36).substring(2, 9);
        const { type = 'success', duration = 3000 } = options;

        setToasts((prev) => [...prev, { id, message, type, duration }]);

        if (duration !== Infinity) {
            setTimeout(() => removeToast(id), duration);
        }
    }, [removeToast]);

    // Shorthands
    toast.success = (msg, opts) => toast(msg, { ...opts, type: 'success' });
    toast.error = (msg, opts) => toast(msg, { ...opts, type: 'error' });
    toast.info = (msg, opts) => toast(msg, { ...opts, type: 'info' });
    toast.warning = (msg, opts) => toast(msg, { ...opts, type: 'warning' });
    toast.loading = (msg, opts) => toast(msg, { ...opts, type: 'loading', duration: Infinity });

    return (
        <ToastContext.Provider value={toast}>
            {children}
            <div className="fixed top-6 left-1/2 -translate-x-1/2 z-[9999] flex flex-col gap-3 pointer-events-none items-center">
                {toasts.map((t) => (
                    <ToastItem
                        key={t.id}
                        toast={t}
                        onRemove={() => removeToast(t.id)}
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

const ToastItem = React.forwardRef(({ toast, onRemove }, ref) => {
    const icons = {
        success: <CheckCircle2 className="text-emerald-500" size={18} />,
        error: <AlertCircle className="text-rose-500" size={18} />,
        warning: <AlertCircle className="text-amber-500" size={18} />,
        info: <Info className="text-blue-500" size={18} />,
        loading: <Loader2 className="text-violet-500 animate-spin" size={18} />,
    };

    const themes = {
        success: 'border-emerald-500/10 bg-white dark:bg-gray-800 shadow-xl shadow-emerald-500/5',
        error: 'border-rose-500/10 bg-white dark:bg-gray-800 shadow-xl shadow-rose-500/5',
        warning: 'border-amber-500/10 bg-white dark:bg-gray-800 shadow-xl shadow-amber-500/5',
        info: 'border-blue-500/10 bg-white dark:bg-gray-800 shadow-xl shadow-blue-500/5',
        loading: 'border-violet-500/10 bg-white dark:bg-gray-800 shadow-xl shadow-violet-500/5',
    };

    return (
        <div
            ref={ref}
            className={`
                pointer-events-auto
                flex items-center gap-3 pl-2 pr-2 py-2 rounded-full border shadow-2xl
                animate-toast-enter hover:scale-105 transition-transform duration-200
                ${themes[toast.type]}
            `}
        >
            <div className="w-8 h-8 rounded-full bg-gray-50 dark:bg-gray-900/50 flex items-center justify-center shrink-0 border border-gray-100 dark:border-gray-700/50">
                {icons[toast.type]}
            </div>
            <div className="text-[13px] font-bold text-gray-700 dark:text-gray-200 px-1 whitespace-nowrap">
                {toast.message}
            </div>
            <button
                onClick={onRemove}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-400 dark:text-gray-500 transition-all active:scale-90"
            >
                <X size={14} />
            </button>
        </div>
    );
});
