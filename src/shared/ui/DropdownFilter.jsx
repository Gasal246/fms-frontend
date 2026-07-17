import React, { useState, useRef, useEffect } from 'react';
import Transition from './Transition';

function DropdownFilter({
    align,
    selectedStatus = [],
    onStatusChange
}) {

    const [dropdownOpen, setDropdownOpen] = useState(false);

    const trigger = useRef(null);
    const dropdown = useRef(null);

    // Check if controlled or uncontrolled (for backward compatibility or if used elsewhere without props)
    // But for this task, we assume it will be controlled.
    // However, to avoid breaking if props aren't passed yet, we could use internal state if props are missing, 
    // but the instruction implies connecting it. 
    // I will simply replace the internal state with the usage of props 
    // assuming the parent will pass them. 
    // Actually, looking at the previous file content, it takes `align` as prop.
    // I'll add `selectedStatus` and `onStatusChange` to destructured props.

    const handleStatusChange = (status) => {
        if (onStatusChange) {
            const newStatus = selectedStatus.includes(status)
                ? selectedStatus.filter((s) => s !== status)
                : [...selectedStatus, status];
            onStatusChange(newStatus);
        }
    };

    // close on click outside
    useEffect(() => {
        const clickHandler = ({ target }) => {
            if (!dropdown.current) return;
            if (!dropdownOpen || dropdown.current.contains(target) || trigger.current.contains(target)) return;
            setDropdownOpen(false);
        };
        document.addEventListener('click', clickHandler);
        return () => document.removeEventListener('click', clickHandler);
    });

    // close if the esc key is pressed
    useEffect(() => {
        const keyHandler = ({ keyCode }) => {
            if (!dropdownOpen || keyCode !== 27) return;
            setDropdownOpen(false);
        };
        document.addEventListener('keydown', keyHandler);
        return () => document.removeEventListener('keydown', keyHandler);
    });

    return (
        <div className="relative inline-flex w-full sm:w-auto">
            <button
                ref={trigger}
                className="btn px-2.5 w-full sm:w-auto justify-between bg-white dark:bg-gray-800 border-gray-200 hover:border-gray-300 dark:border-gray-700/60 dark:hover:border-gray-600 text-gray-400 dark:text-gray-500"
                aria-haspopup="true"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                aria-expanded={dropdownOpen}
            >
                <span className="sr-only">Filter</span>
                <wbr />
                <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16">
                    <path d="M0 3a1 1 0 0 1 1-1h14a1 1 0 1 1 0 2H1a1 1 0 0 1-1-1ZM3 8a1 1 0 0 1 1-1h8a1 1 0 1 1 0 2H4a1 1 0 0 1-1-1ZM7 12a1 1 0 1 0 0 2h2a1 1 0 1 0 0-2H7Z" />
                </svg>
            </button>
            <Transition
                show={dropdownOpen}
                tag="div"
                className={`origin-top-right z-10 absolute top-full left-0 right-auto min-w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 pt-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${align === 'right' ? 'md:left-auto md:right-0' : 'md:left-0 md:right-auto'
                    }`}
                enter="transition ease-out duration-200 transform"
                enterStart="opacity-0 -translate-y-2"
                enterEnd="opacity-100 translate-y-0"
                leave="transition ease-out duration-200"
                leaveStart="opacity-100"
                leaveEnd="opacity-0"
            >
                <div>
                    <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase pt-1.5 pb-2 px-3">Filters</div>
                    <ul className="mb-4">

                        <li className="py-1 px-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="form-checkbox"
                                    checked={selectedStatus.includes("active")}
                                    onChange={() => handleStatusChange("active")}
                                />
                                <span className="text-sm font-medium ml-2 text-green-700">Active</span>
                            </label>
                        </li>

                        <li className="py-1 px-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="form-checkbox"
                                    checked={selectedStatus.includes("pending")}
                                    onChange={() => handleStatusChange("pending")}
                                />
                                <span className="text-sm font-medium ml-2 text-yellow-700">Pending</span>
                            </label>
                        </li>

                        <li className="py-1 px-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="form-checkbox"
                                    checked={selectedStatus.includes("blocked")}
                                    onChange={() => handleStatusChange("blocked")}
                                />
                                <span className="text-sm font-medium ml-2 text-red-700">Blocked</span>
                            </label>
                        </li>

                        <li className="py-1 px-3">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    className="form-checkbox"
                                    checked={selectedStatus.includes("deleted")}
                                    onChange={() => handleStatusChange("deleted")}
                                />
                                <span className="text-sm font-medium ml-2 text-gray-500">Deleted</span>
                            </label>
                        </li>

                    </ul>

                    <div className="py-2 px-3 border-t border-gray-200 dark:border-gray-700/60 bg-gray-50 dark:bg-gray-700/20">
                        <ul className="flex items-center justify-between">
                            <li>
                                <button onClick={() => onStatusChange([])} className="btn-xs bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 hover:border-gray-300 dark:hover:border-gray-600 text-red-500">
                                    Clear
                                </button>
                            </li>
                            <li>
                                <button
                                    className="btn-xs bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                                    onClick={() => setDropdownOpen(false)}
                                    onBlur={() => setDropdownOpen(false)}
                                >
                                    Apply
                                </button>
                            </li>
                        </ul>
                    </div>
                </div>
            </Transition>
        </div>
    );
}

export default DropdownFilter;
