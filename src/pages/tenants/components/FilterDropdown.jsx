import React, { useState, useRef, useEffect, memo } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const FilterDropdown = memo(({ icon: Icon, value, options, onChange, placeholder }) => {
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const selected = options.find(o => o.id === value);

    return (
        <div ref={ref} className="relative inline-flex">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 border-2 active:scale-95
                    ${value
                        ? 'bg-violet-500 text-white border-violet-500'
                        : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-100 dark:border-gray-700 hover:border-violet-500/20 shadow-sm'
                    }`}
            >
                <Icon size={14} className="shrink-0" />
                <span className="truncate max-w-[100px]">{selected ? selected.name : placeholder}</span>
                <ChevronDown size={14} className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute top-full left-0 mt-1 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg shadow-lg overflow-hidden z-50 animate-fade-in">
                    <div className="py-1">
                        {options.length === 0 ? (
                            <div className="px-4 py-2 text-sm text-gray-400 dark:text-gray-500">No options</div>
                        ) : (
                            options.map(opt => (
                                <button
                                    key={opt.id}
                                    onClick={() => { onChange(opt.id); setOpen(false); }}
                                    className={`w-full text-left px-4 py-2 text-sm transition-colors flex items-center justify-between
                                        ${value === opt.id
                                            ? 'bg-violet-500 text-white'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-violet-50 dark:hover:bg-violet-500/10'
                                        }`}
                                >
                                    <span>{opt.name}</span>
                                    {value === opt.id && <Check size={14} />}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
});

FilterDropdown.displayName = 'FilterDropdown';

export default FilterDropdown;
