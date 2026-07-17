import React, { useRef, useEffect } from 'react';
import Transition from '../utils/Transition';

function ModalBasic({
  children,
  id,
  title,
  modalOpen,
  setModalOpen,
  maxWidth = 'max-w-xl'
}) {

  const modalContent = useRef(null);

  // close on click outside
  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!modalOpen || !modalContent.current) return;
      if (modalContent.current.contains(target)) return;
      // If click is inside a Radix Popover/Dropdown wrapper, do not close the modal
      if (target.closest && target.closest('[data-radix-popper-content-wrapper]')) return;
      setModalOpen(false);
    };
    document.addEventListener('mousedown', clickHandler);
    return () => document.removeEventListener('mousedown', clickHandler);
  }, [modalOpen, setModalOpen]);

  // close if the esc key is pressed
  useEffect(() => {
    const keyHandler = ({ keyCode }) => {
      if (!modalOpen || keyCode !== 27) return;
      setModalOpen(false);
    };
    document.addEventListener('keydown', keyHandler);
    return () => document.removeEventListener('keydown', keyHandler);
  }, [modalOpen, setModalOpen]);

  return (
    <>
      {/* Modal backdrop */}
      <Transition
        className="fixed inset-0 bg-gray-900/40 backdrop-blur-[2px] z-50 transition-opacity"
        show={modalOpen}
        enter="transition ease-out duration-300"
        enterStart="opacity-0"
        enterEnd="opacity-100"
        leave="transition ease-out duration-200"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
        aria-hidden="true"
      />
      {/* Modal dialog */}
      <Transition
        id={id}
        className="fixed inset-0 z-50 overflow-y-auto no-scrollbar flex items-start sm:items-center justify-center px-4 sm:px-6 py-8 sm:py-4"
        role="dialog"
        aria-modal="true"
        show={modalOpen}
        enter="transition ease-out duration-300"
        enterStart="opacity-0 scale-95"
        enterEnd="opacity-100 scale-100"
        leave="transition ease-in duration-200"
        leaveStart="opacity-100 scale-100"
        leaveEnd="opacity-0 scale-95"
      >
        <div ref={modalContent} className={`bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-visible ${maxWidth} w-full border border-gray-200 dark:border-gray-700/60`}>
          {/* Modal header */}
          {title && (
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700/60">
              <div className="flex justify-between items-center">
                <div className="font-bold text-lg text-gray-800 dark:text-gray-100">{title}</div>
                <button
                  className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                  onClick={(e) => { e.stopPropagation(); setModalOpen(false); }}
                >
                  <div className="sr-only">Close</div>
                  <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16">
                    <path d="M7.95 6.536l4.242-4.243a1 1 0 111.415 1.414L9.364 7.95l4.243 4.242a1 1 0 11-1.415 1.415L7.95 9.364l-4.243 4.243a1 1 0 01-1.414-1.415L6.536 7.95 2.293 3.707a1 1 0 011.414-1.414L7.95 6.536z" />
                  </svg>
                </button>
              </div>
            </div>
          )}
          {children}
        </div>
      </Transition>
    </>
  );
}

export default ModalBasic;
