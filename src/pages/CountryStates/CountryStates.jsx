import React, { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCountryStates, addCountryState, removeCountryState } from '../../features/country_states/countryStatesThunk';
import { clearCountryStateError } from '../../features/country_states/countryStatesSlice';
import { Plus, Search, RotateCcw, Globe, Trash2, Inbox, Loader2 } from 'lucide-react';
import ModalBasic from '../../components/ModalBasic';
import DropdownClassic from '../../components/DropdownClassic';
import { useToast } from '../../context/ToastContext';

const NATIONALITY_OPTIONS = [
    { id: '', value: 'Select Nationality' },
    { id: 'Emirati', value: 'Emirati' },
    { id: 'Indian', value: 'Indian' },
    { id: 'Pakistani', value: 'Pakistani' },
    { id: 'Egyptian', value: 'Egyptian' },
    { id: 'Filipino', value: 'Filipino' },
    { id: 'Nepalese', value: 'Nepalese' }
];

function CountryStates() {
    const dispatch = useDispatch();
    const toast = useToast();

    const { countryStates, status, error, actionLoading } = useSelector(s => s.countryStates || { countryStates: [] });

    const [searchQuery, setSearchQuery] = useState('');
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [targetCountryState, setTargetCountryState] = useState(null);

    // Form state
    const [form, setForm] = useState({ country_state_name: '', nationality_name: '' });
    const [validationError, setValidationError] = useState('');

    useEffect(() => {
        dispatch(fetchCountryStates());
    }, [dispatch]);

    const handleRefresh = () => {
        setSearchQuery('');
        dispatch(fetchCountryStates());
    };

    const handleAddOpen = () => {
        setForm({ country_state_name: '', nationality_name: '' });
        setValidationError('');
        dispatch(clearCountryStateError());
        setAddModalOpen(true);
    };

    const handleAddSubmit = async (e) => {
        e.preventDefault();
        setValidationError('');

        if (!form.country_state_name.trim() || !form.nationality_name.trim()) {
            setValidationError('Both Country State Name and Nationality Name are required');
            return;
        }

        try {
            await dispatch(addCountryState({
                country_state_name: form.country_state_name.trim(),
                nationality_name: form.nationality_name.trim()
            })).unwrap();
            toast.success('Country State created successfully');
            setAddModalOpen(false);
        } catch (err) {
            console.error('Failed to create country state:', err);
            const msg = typeof err === 'object' ? err?.message || err?.error || 'Failed to create country state' : err;
            toast.error(msg);
        }
    };

    const handleDeleteClick = (c) => {
        setTargetCountryState(c);
        setDeleteModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!targetCountryState) return;
        try {
            await dispatch(removeCountryState(targetCountryState.id || targetCountryState._id)).unwrap();
            toast.success('Country State deleted successfully');
            setDeleteModalOpen(false);
            setTargetCountryState(null);
        } catch (err) {
            console.error('Failed to delete country state:', err);
            const msg = typeof err === 'object' ? err?.message || err?.error || 'Failed to delete country state' : err;
            toast.error(msg);
        }
    };

    // Client-side filtration
    const filteredCountryStates = useMemo(() => {
        if (!countryStates) return [];
        return countryStates.filter(c => {
            const query = (searchQuery || '').toLowerCase();
            return (
                c.country_state_name?.toLowerCase().includes(query) ||
                c.nationality_name?.toLowerCase().includes(query)
            );
        });
    }, [countryStates, searchQuery]);

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        try {
            return new Date(dateStr).toLocaleDateString(undefined, {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });
        } catch (e) {
            return 'N/A';
        }
    };

    const isSearching = searchQuery.length > 0;

    return (
        <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Header */}
                <div className="mb-6 flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100">Country States</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Manage country states and nationalities details.
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleRefresh}
                            className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                            title="Refresh"
                        >
                            <RotateCcw
                                size={18}
                                className={`text-gray-500 dark:text-gray-400 group-hover:text-violet-600 transition-colors ${status === 'loading' ? 'animate-spin' : ''}`}
                            />
                        </button>
                        <button
                            onClick={handleAddOpen}
                            className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs md:text-sm font-bold transition-all shadow-md shadow-violet-500/20 active:scale-95 flex items-center gap-2"
                        >
                            <Plus size={16} />
                            Add Country State
                        </button>
                    </div>
                </div>

                {/* Search Bar */}
                <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-2 mb-6 border-b border-gray-200/60 dark:border-gray-700/40">
                    <div className="relative w-full xl:w-96">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                            <Search className="text-gray-400" size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by country state name or nationality..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5"
                        />
                    </div>
                </div>

                {/* Country States Grid/Table */}
                {status === 'loading' && countryStates.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-32 gap-3 text-gray-400">
                        <Loader2 size={32} className="animate-spin text-violet-500" />
                        <p className="text-sm font-medium">Loading country states...</p>
                    </div>
                ) : filteredCountryStates.length > 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/60 overflow-hidden shadow-sm">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/50">
                                        <th className="p-4 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-6">
                                            Country State Name
                                        </th>
                                        <th className="p-4 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                                            Nationality
                                        </th>
                                        <th className="p-4 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                                            Created On
                                        </th>
                                        <th className="p-4 text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest text-right pr-6">
                                            Actions
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredCountryStates.map((c) => {
                                        const cId = c.id || c._id;
                                        return (
                                            <tr
                                                key={cId}
                                                className="border-b border-gray-100 dark:border-gray-700/60 hover:bg-gray-50/30 dark:hover:bg-gray-700/10 transition-colors"
                                            >
                                                <td className="p-4 pl-6 text-sm font-bold text-gray-800 dark:text-gray-100 flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                                                        <Globe size={16} />
                                                    </div>
                                                    {c.country_state_name}
                                                </td>
                                                <td className="p-4 text-sm font-medium text-gray-600 dark:text-gray-300">
                                                    {c.nationality_name}
                                                </td>
                                                <td className="p-4 text-xs font-medium text-gray-400 dark:text-gray-500">
                                                    {formatDate(c.createdAt)}
                                                </td>
                                                <td className="p-4 text-right pr-6">
                                                    <button
                                                        onClick={() => handleDeleteClick(c)}
                                                        className="p-2 bg-rose-50 hover:bg-rose-100 dark:bg-rose-500/10 dark:hover:bg-rose-500/20 border border-rose-100 dark:border-rose-500/20 rounded-xl text-rose-600 dark:text-rose-400 transition-all duration-200 active:scale-95"
                                                        title="Delete Country State"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-32 gap-3 text-gray-400 dark:text-gray-500 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 rounded-2xl">
                        <Inbox size={48} className="opacity-30 text-gray-300 dark:text-gray-600" />
                        <h3 className="text-base font-semibold">
                            {isSearching ? 'No matching country states found' : 'No country states created'}
                        </h3>
                        <p className="text-sm text-center max-w-[280px]">
                            {isSearching
                                ? 'Try refining your search keyword.'
                                : 'Create country states here and assign them as needed.'}
                        </p>
                    </div>
                )}
            </div>

            {/* CREATE COUNTRY STATE MODAL */}
            <ModalBasic
                id="create-country-state-modal"
                modalOpen={addModalOpen}
                setModalOpen={setAddModalOpen}
                title="Add New Country State"
            >
                <form onSubmit={handleAddSubmit} className="p-5">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Country State Name
                            </label>
                            <input
                                type="text"
                                value={form.country_state_name}
                                onChange={e => setForm(prev => ({ ...prev, country_state_name: e.target.value }))}
                                placeholder="e.g. Al Quoz State"
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm font-semibold text-gray-800 dark:text-gray-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            />
                        </div>

                        <div className="flex flex-col">
                            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                                Nationality
                            </label>
                            <DropdownClassic
                                options={NATIONALITY_OPTIONS}
                                selected={form.nationality_name}
                                setSelected={val => setForm(prev => ({ ...prev, nationality_name: val }))}
                            />
                        </div>

                        {validationError && (
                            <p className="text-red-500 text-xs font-semibold">{validationError}</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-5 mt-6 border-t border-gray-100 dark:border-gray-800">
                        <button
                            type="button"
                            onClick={() => setAddModalOpen(false)}
                            className="px-5 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={actionLoading}
                            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-sm font-bold text-white transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {actionLoading ? <Loader2 size={16} className="animate-spin" /> : 'Save Changes'}
                        </button>
                    </div>
                </form>
            </ModalBasic>

            {/* DELETE COUNTRY STATE MODAL */}
            <ModalBasic
                id="delete-country-state-modal"
                modalOpen={deleteModalOpen}
                setModalOpen={setDeleteModalOpen}
                title="Confirm Deletion"
            >
                <div className="px-5 py-4">
                    <p className="text-gray-600 dark:text-gray-300 text-sm">
                        Are you sure you want to delete{' '}
                        <span className="font-bold text-gray-800 dark:text-white underline decoration-red-500/30">
                            {targetCountryState?.country_state_name}
                        </span>?
                        This action cannot be undone.
                    </p>
                </div>
                <div className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={() => setDeleteModalOpen(false)}
                        className="px-5 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 dark:text-gray-300 transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={confirmDelete}
                        disabled={actionLoading}
                        className="px-5 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold shadow-lg shadow-red-500/20 active:scale-95 flex items-center justify-center gap-1.5"
                    >
                        {actionLoading ? <Loader2 size={14} className="animate-spin" /> : null}
                        Yes, Delete
                    </button>
                </div>
            </ModalBasic>
        </div>
    );
}

export default CountryStates;
