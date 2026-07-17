import React from 'react';
import { useSelector } from 'react-redux';
import { Clock, CheckCircle2, LogOut, Info, Calendar } from 'lucide-react';
import moment from 'moment';

const AttendanceSummaryModal = ({ date }) => {
    const { userSummary, summaryLoading, summaryError } = useSelector((state) => state.attendance);

    if (summaryLoading) {
        return (
            <div className="p-8 flex flex-col items-center justify-center space-y-4">
                <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">Loading summary details...</p>
            </div>
        );
    }

    if (summaryError) {
        return (
            <div className="p-8 text-center text-red-500">
                <p>{summaryError}</p>
            </div>
        );
    }

    if (!userSummary || !userSummary.records || userSummary.records.length === 0) {
        return (
            <div className="p-8 flex flex-col items-center justify-center space-y-3 text-center">
                <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800/50 rounded-full flex items-center justify-center mb-2 border border-gray-100 dark:border-gray-700">
                    <Info className="text-gray-400" size={28} />
                </div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200">No Records</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    No detailed check-in/check-out records found for this date.
                </p>
            </div>
        );
    }

    const { records, total_hours } = userSummary;

    return (
        <div className="px-5 py-6 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
            {/* Header / Summary Info */}
            <div className="flex items-center justify-between p-4 bg-violet-50/50 dark:bg-violet-500/5 rounded-xl border border-violet-100 dark:border-violet-500/10">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-violet-100 dark:bg-violet-500/20 flex items-center justify-center border border-violet-200 dark:border-violet-500/30">
                        <Calendar size={18} className="text-violet-600 dark:text-violet-400" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Date</div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {moment(date).format('MMMM Do, YYYY')}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center border border-emerald-200 dark:border-emerald-500/30">
                        <Clock size={18} className="text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                        <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-0.5">Total Hours</div>
                        <div className="text-sm font-bold text-gray-900 dark:text-white text-right">
                            {total_hours ? `${total_hours.toFixed(2)} hrs` : '0.00 hrs'}
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline */}
            <div>
                <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Clock size={12} className="text-violet-500" /> Activity Timeline
                </div>
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-4 before:-translate-x-px md:before:ml-5 md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-gray-200 dark:before:via-gray-700 before:to-transparent">
                    {records.map((record, index) => (
                        <div key={record.id || index} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                            {/* Icon */}
                            <div className="flex items-center justify-center w-8 h-8 rounded-full border-4 border-white dark:border-gray-900 bg-violet-500 text-white shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                                <CheckCircle2 size={12} />
                            </div>

                            {/* Content */}
                            <div className="w-[calc(100%-3rem)] md:w-[calc(50%-2rem)] p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800/50 shadow-sm">
                                <div className="flex flex-col gap-2">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 text-sm font-semibold">
                                            <CheckCircle2 size={14} />
                                            Check-In: {moment(record.check_in).format('hh:mm A')}
                                        </div>
                                        {record.is_manual && (
                                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20">
                                                Manual
                                            </span>
                                        )}
                                    </div>

                                    {record.check_out ? (
                                        <div className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 text-sm font-semibold border-t border-gray-100 dark:border-gray-700/50 pt-2">
                                            <LogOut size={14} />
                                            Check-Out: {moment(record.check_out).format('hh:mm A')}
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-1.5 text-gray-500 text-sm font-medium border-t border-gray-100 dark:border-gray-700/50 pt-2">
                                            <Clock size={14} />
                                            Active session...
                                        </div>
                                    )}

                                    {record.notes && (
                                        <div className="mt-1.5 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/80 p-2 rounded-lg border border-gray-100 dark:border-gray-700/40">
                                            <span className="font-semibold text-gray-700 dark:text-gray-300">Reason/Note:</span> {record.notes}
                                        </div>
                                    )}

                                    {record.total_hours && (
                                        <div className="mt-1 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-800/80 px-2 py-1 rounded inline-flex w-fit">
                                            Duration: {record.total_hours.toFixed(2)} hours
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AttendanceSummaryModal;
