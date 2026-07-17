import React, { useState, useEffect } from 'react';
import ModalBasic from './ModalBasic';
import DropdownClassic from './DropdownClassic';
import { AlertCircle, Clock, CheckCircle } from 'lucide-react';

const REASONS = [
    { id: 'Biometric not working', value: 'Biometric not working' },
    { id: 'Card misplaced', value: 'Card misplaced' },
    { id: 'System offline', value: 'System offline' },
    { id: 'Forgot to scan', value: 'Forgot to scan' },
    { id: 'Other', value: 'Other (Enter custom reason)' },
];

function AttendanceNoteModal({ isOpen, onClose, onSubmit, title, actionLabel }) {
    const [selectedReason, setSelectedReason] = useState('');
    const [customReason, setCustomReason] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (isOpen) {
            setSelectedReason('');
            setCustomReason('');
            setError('');
        }
    }, [isOpen]);

    const handleConfirm = () => {
        if (!selectedReason) {
            setError('Please select a reason.');
            return;
        }
        if (selectedReason === 'Other' && !customReason.trim()) {
            setError('Please specify the custom reason.');
            return;
        }

        const finalReason = selectedReason === 'Other' ? customReason.trim() : selectedReason;
        onSubmit(finalReason);
    };

    const isSubmitDisabled = !selectedReason || (selectedReason === 'Other' && !customReason.trim());

    return (
        <ModalBasic
            id="attendance-note-modal"
            modalOpen={isOpen}
            setModalOpen={onClose}
            title={title || 'Manual Attendance Note'}
        >
            <div className="p-5 space-y-4">
                {error && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-red-700 dark:text-red-400 font-medium">{error}</p>
                    </div>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                            Reason for Manual Entry *
                        </label>
                        <DropdownClassic
                            options={[
                                { id: '', value: '-- Choose a Reason --' },
                                ...REASONS
                            ]}
                            selected={selectedReason}
                            setSelected={(id) => {
                                setSelectedReason(id);
                                setError('');
                            }}
                        />
                    </div>

                    {selectedReason === 'Other' && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-200">
                            <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">
                                Specify Other Reason *
                            </label>
                            <textarea
                                autoFocus
                                rows={3}
                                placeholder="Enter custom reason details..."
                                value={customReason}
                                onChange={(e) => {
                                    setCustomReason(e.target.value);
                                    if (e.target.value.trim()) setError('');
                                }}
                                className="form-input w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-400 outline-none transition-all text-sm font-medium"
                            />
                        </div>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 dark:border-gray-700/60">
                <button
                    type="button"
                    onClick={onClose}
                    className="text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                >
                    Cancel
                </button>
                <button
                    disabled={isSubmitDisabled}
                    onClick={handleConfirm}
                    className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-lg shadow-violet-500/20 active:scale-95 text-sm disabled:opacity-50 disabled:cursor-not-allowed font-bold"
                >
                    <CheckCircle size={16} />
                    <span>{actionLabel || 'Confirm'}</span>
                </button>
            </div>
        </ModalBasic>
    );
}

export default AttendanceNoteModal;
