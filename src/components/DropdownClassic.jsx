import React, { useState, useRef, useEffect, useMemo } from 'react';
import Transition from '../utils/Transition';

function DropdownClassic({
  options = [],
  selected,
  setSelected,
  disabled = false,
  hasSearch = false,
  maxHeight = 'max-h-60',
  onSearchChange,
  className,
  align = 'left',
  widthClass = 'w-full min-w-[200px]'
}) {

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const trigger = useRef(null);
  const dropdown = useRef(null);
  const searchInput = useRef(null);

  // Filter options based on search term
  const filteredOptions = useMemo(() => {
    if (!hasSearch || !searchTerm) return options;
    return options.filter(opt =>
      opt.value?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      (opt.phone && opt.phone.toString().toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [options, hasSearch, searchTerm]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (dropdownOpen && hasSearch && searchInput.current) {
      setTimeout(() => {
        searchInput.current?.focus();
      }, 100);
    }
    if (!dropdownOpen) {
      setSearchTerm('');
    }
  }, [dropdownOpen, hasSearch]);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!dropdown.current) return;
      if (!dropdownOpen || dropdown.current.contains(target) || trigger.current.contains(target)) return;
      setDropdownOpen(false);
    };
    document.addEventListener('click', clickHandler);
    return () => document.removeEventListener('click', clickHandler);
  }, [dropdownOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!dropdownOpen || keyCode !== 27) return;
      setDropdownOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  }, [dropdownOpen]);

  return (
    <div className={`relative inline-flex ${className ? '' : 'w-full sm:w-auto'}`}>
       <button
        ref={trigger}
        type="button"
        className={className || `btn justify-between w-full sm:min-w-44 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 transition-all ${disabled ? 'opacity-60 cursor-not-allowed pointer-events-none bg-gray-50' : 'hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 hover:text-gray-800 dark:text-gray-300 dark:hover:text-gray-100'}`}
        aria-label="Select option"
        aria-haspopup="true"
        onClick={() => !disabled && setDropdownOpen(!dropdownOpen)}
        aria-expanded={dropdownOpen}
        disabled={disabled}
      >
        <span className="flex items-center">
          <span>{options.find(o => (o.id !== undefined ? o.id : o._id) === selected)?.value || 'select '}</span>
        </span>
        <svg className="shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500" width="11" height="7" viewBox="0 0 11 7">
          <path d="M5.4 6.8L0 1.4 1.4 0l4 4 4-4 1.4 1.4z" />
        </svg>
      </button>
      <Transition
        show={dropdownOpen}
        tag="div"
        className={`z-10 absolute top-full ${align === 'right' ? 'right-0' : 'left-0'} ${widthClass} bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1`}
        enter="transition ease-out duration-100 transform"
        enterStart="opacity-0 -translate-y-2"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-out duration-100"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
      >
        <div ref={dropdown}>
          {hasSearch && (
            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-700/60">
              <div className="relative">
                <input
                  ref={searchInput}
                  type="text"
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 rounded-md focus:ring-1 focus:ring-violet-500 transition-all"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    if (onSearchChange) onSearchChange(e.target.value);
                  }}
                  onClick={(e) => e.stopPropagation()}
                />
                <div className="absolute left-2.5 top-1/2 -translate-y-1/2">
                  <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          )}
          <div className={`font-medium text-sm text-gray-600 dark:text-gray-300 overflow-y-auto ${maxHeight}`}>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => {
                const optionId = option.id !== undefined ? option.id : option._id;
                const isSelected = optionId === selected;
                return (
                  <button
                    key={optionId !== undefined && optionId !== null ? optionId : `dropdown-opt-${index}`}
                    type="button"
                    tabIndex="0"
                    className={`flex items-center w-full hover:bg-gray-50 dark:hover:bg-gray-700/20 py-2 px-3 cursor-pointer ${isSelected && 'text-violet-500 bg-violet-50/30 dark:bg-violet-500/5'}`}
                    onClick={() => { setSelected(optionId); setDropdownOpen(false); }}
                  >
                    <svg className={`shrink-0 mr-2 fill-current text-violet-500 ${!isSelected && 'invisible'}`} width="12" height="9" viewBox="0 0 12 9">
                      <path d="M10.28.28L3.989 6.575 1.695 4.28A1 1 0 00.28 5.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28.28z" />
                    </svg>
                    <span className="truncate">{option.value}</span>
                  </button>
                )
              })
            ) : (
              <div className="py-4 px-3 text-center text-xs text-gray-400 italic">
                No results found
              </div>
            )}
          </div>
        </div>
      </Transition>
    </div>
  );
}

export default DropdownClassic;
