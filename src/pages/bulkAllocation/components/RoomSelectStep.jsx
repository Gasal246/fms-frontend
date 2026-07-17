import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Loader2, AlertCircle, ChevronRight,
    BedDouble, Building2, Trash2, Search, SlidersHorizontal, Eye
} from 'lucide-react';
import DropdownClassic from '../../../components/DropdownClassic';
import PaginationClassic from '../../../components/PaginationClassic';

const STATUS_COLORS = {
    Available: { bg: 'bg-emerald-50 dark:bg-emerald-500/10', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-100 dark:border-emerald-500/20' },
    Occupied: { bg: 'bg-amber-50 dark:bg-amber-500/10', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-100 dark:border-amber-500/20' },
    Full: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-500/20' },
    'To clean': { bg: 'bg-sky-50 dark:bg-sky-500/10', text: 'text-sky-600 dark:text-sky-400', border: 'border-sky-100 dark:border-sky-500/20' },
    'Out of service': { bg: 'bg-gray-50 dark:bg-gray-500/10', text: 'text-gray-600 dark:text-gray-400', border: 'border-gray-100 dark:border-gray-500/20' },
    Repair: { bg: 'bg-rose-50 dark:bg-rose-500/10', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-100 dark:border-rose-500/20' },
    Default: { bg: 'bg-slate-50 dark:bg-slate-500/10', text: 'text-slate-600 dark:text-slate-400', border: 'border-slate-100 dark:border-slate-500/20' },
};

const getStatusDetails = (server_status, available_space, room_status_name) => {
    const s = Number(server_status);

    if (s === 0) {
        return {
            label: 'Deactive',
            ...STATUS_COLORS.Repair
        };
    }

    if (room_status_name) {
        return {
            label: room_status_name,
            ...(STATUS_COLORS[room_status_name] || STATUS_COLORS.Default)
        };
    }

    if (s === 2 || (s === 1 && Number(available_space) === 0)) {
        return {
            label: 'Occupied',
            ...STATUS_COLORS.Occupied
        };
    }

    return {
        label: 'Available',
        ...STATUS_COLORS.Available
    };
};

export default function RoomSelectStep({
    // navigation
    onNext,
    onCancel,
    // filter state
    camps, zones, buildings, companies,
    siteId, setSiteId,
    zoneId, setZoneId,
    buildingId, setBuildingId,
    companyFilterId, setCompanyFilterId,
    roomStatuses,
    selectedRoomStatusId,
    setSelectedRoomStatusId,
    searchTerm, setSearchTerm,
    showOnlySelected, setShowOnlySelected,
    onRefresh,
    // room data
    loadingRooms,
    filteredRooms,
    paginatedRooms,
    roomPage, setRoomPage,
    roomLimit,
    selectedRooms, setSelectedRooms,
    handleRoomToggle,
    handleSelectAllRooms,
    companyValidationError,
    totalAvailableBeds,
    targetCompany,
}) {
    const navigate = useNavigate();

    return (
        <div className="w-1/3 h-full px-2 flex flex-col min-h-0">
            {/* Step header + nav */}
            <div className="mb-4 shrink-0 flex items-center justify-between gap-4">
                <div>
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white">Step 1: Select Rooms</h2>
                    <p className="text-xs text-gray-400 mt-1">Select rooms to calculate available capacity (must belong to the same company or owner rooms)</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={onCancel}
                        className="btn bg-transparent border-gray-250 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300 shadow-xs transition-all active:scale-95 text-xs py-1.5 px-3"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onNext}
                        disabled={selectedRooms.length === 0 || !!companyValidationError}
                        className="btn bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center gap-1.5 border border-transparent disabled:bg-transparent disabled:border-slate-300 dark:disabled:border-slate-700 disabled:text-slate-400 dark:disabled:text-slate-500 disabled:cursor-not-allowed transition-all active:scale-95 shadow-sm text-xs py-1.5 px-3.5"
                    >
                        Next
                        <ChevronRight size={14} />
                    </button>
                </div>
            </div>

            {/* Search and Filters */}
            <div className="p-4 bg-white dark:bg-gray-800/90 border border-gray-200 dark:border-gray-700/60 rounded-2xl shadow-lg flex flex-wrap gap-3 items-end mb-4 shrink-0">
                <div className="flex flex-col gap-1 flex-grow min-w-[200px] max-w-[280px]">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Search</label>
                    <div className="relative w-full h-[38px] flex items-center">
                        <input
                            type="text"
                            placeholder="Search room no / name"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full pl-4 pr-9 py-2.5 text-xs border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-xl outline-none focus:ring-4 focus:ring-indigo-900/5 dark:focus:ring-white/5 text-gray-800 dark:text-gray-200 placeholder-gray-400 font-medium transition-all shadow-sm h-full"
                        />
                        <Search size={14} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Camp</label>
                    <DropdownClassic
                        options={[{ id: '', value: 'All Camps' }, ...camps.map(c => ({ id: c.id || c._id, value: c.camp_name || c.name }))]}
                        selected={siteId} setSelected={setSiteId} hasSearch={true}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Zone</label>
                    <DropdownClassic
                        options={[{ id: '', value: 'All Zones' }, ...zones.map(z => ({ id: z.id || z._id, value: z.zone_name || z.name }))]}
                        selected={zoneId} setSelected={setZoneId} disabled={!siteId} hasSearch={true}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Building</label>
                    <DropdownClassic
                        options={[{ id: '', value: 'All Buildings' }, ...buildings.map(b => ({ id: b.id || b._id, value: b.building_name || b.name }))]}
                        selected={buildingId} setSelected={setBuildingId} disabled={!zoneId} hasSearch={true}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Company</label>
                    <DropdownClassic
                        options={[{ id: '', value: 'All Companies' }, ...companies.map(c => ({ id: c.id || c._id, value: c.company_name || c.name }))]}
                        selected={companyFilterId} setSelected={setCompanyFilterId} hasSearch={true}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <label className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Status</label>
                    <DropdownClassic
                        options={roomStatuses || []}
                        selected={selectedRoomStatusId}
                        setSelected={setSelectedRoomStatusId}
                    />
                </div>

                <div className="flex gap-2">
                    {(siteId || zoneId || buildingId || companyFilterId || searchTerm || (selectedRoomStatusId && selectedRoomStatusId !== 'All')) && (
                        <button
                            onClick={() => {
                                setSiteId('');
                                setZoneId('');
                                setBuildingId('');
                                setCompanyFilterId('');
                                setSearchTerm('');
                                setSelectedRoomStatusId('All');
                            }}
                            className="px-3 py-2 border border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all shadow-sm active:scale-95 flex items-center gap-1.5 h-[38px]"
                        >
                            <Trash2 size={13} />
                            Clear
                        </button>
                    )}
                </div>
            </div>

            {/* Stats row */}
            <div className="bg-white dark:bg-gray-900/30 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-6 mb-5 shrink-0 shadow-xs">
                <div className="flex flex-wrap items-center gap-8">
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Selected Company</span>
                        <div className="flex items-center gap-2.5">
                            <span className="text-sm font-bold text-gray-800 dark:text-white">
                                {targetCompany ? targetCompany.company_name : selectedRooms.length > 0 ? 'Owner Rooms' : 'Not Selected'}
                            </span>
                            {(targetCompany || selectedRooms.length > 0) && (
                                <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 text-[9px] font-bold uppercase border border-indigo-500/10">
                                    {targetCompany ? 'Company Rooms' : 'Owner Rooms'}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 hidden sm:block" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Selected Rooms</span>
                        <span className="text-sm font-bold text-gray-800 dark:text-white">{selectedRooms.length} Rooms</span>
                    </div>
                    <div className="h-8 w-px bg-gray-200 dark:bg-gray-800 hidden sm:block" />
                    <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-bold text-gray-400 dark:text-gray-550 uppercase tracking-wider">Total Capacity</span>
                        <span className="text-sm font-bold text-gray-800 dark:text-white">{totalAvailableBeds} Beds Available</span>
                    </div>
                </div>
            </div>

            {/* Validation warning */}
            {companyValidationError && (
                <div className="bg-rose-500/5 border border-rose-500/20 px-4 py-2.5 rounded-xl text-xs text-rose-400 font-semibold mb-4 shrink-0 flex items-center gap-2 animate-pulse">
                    <AlertCircle size={16} className="text-rose-500" />
                    <span>{companyValidationError}</span>
                </div>
            )}

            {/* List action row */}
            <div className="flex items-center justify-between mb-4 shrink-0 px-1 select-none">
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="show-only-selected-checkbox"
                        checked={showOnlySelected}
                        onChange={e => { setShowOnlySelected(e.target.checked); setRoomPage(1); }}
                        className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                    />
                    <label htmlFor="show-only-selected-checkbox" className="text-sm font-semibold text-slate-700 dark:text-slate-300 select-none cursor-pointer">
                        Show only selected rooms
                    </label>
                </div>
                <div className="flex items-center gap-4">
                    {selectedRooms.length > 0 && (
                        <button
                            onClick={() => setSelectedRooms([])}
                            className="text-rose-500 hover:text-rose-400 flex items-center gap-1.5 text-xs font-bold transition-all"
                        >
                            <Trash2 size={14} />
                            Clear Selection
                        </button>
                    )}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            id="select-all-rooms-checkbox"
                            checked={selectedRooms.length === filteredRooms.length && filteredRooms.length > 0}
                            onChange={handleSelectAllRooms}
                            className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                        />
                        <label htmlFor="select-all-rooms-checkbox" className="text-sm text-gray-700 dark:text-gray-300 font-semibold select-none cursor-pointer">
                            Select All
                        </label>
                    </div>
                </div>
            </div>

            {/* Room cards grid */}
            <div className="flex-1 overflow-y-auto pr-1 min-h-0">
                {loadingRooms ? (
                    <div className="flex flex-col justify-center items-center h-48 gap-2">
                        <Loader2 className="animate-spin text-indigo-500" size={24} />
                        <span className="text-xs text-gray-400">Loading rooms...</span>
                    </div>
                ) : filteredRooms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-48 text-slate-500 dark:text-slate-400 bg-slate-50/50 dark:bg-slate-900/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-6">
                        <Building2 size={32} className="opacity-30 mb-2" />
                        <span className="text-xs italic">No rooms match filters.</span>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 select-none pr-1">
                        {paginatedRooms.map(room => {
                            const isSelected = selectedRooms.some(r => (r.id || r._id) === (room.id || room._id));
                            const isCompany = room.company_id && room.company_id.company_name;
                            const statusDetails = getStatusDetails(room.status, room.available_space, room.room_status?.name);

                            return (
                                <div
                                    key={room.id || room._id}
                                    onClick={() => handleRoomToggle(room)}
                                    className={`bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 border group flex flex-col h-full transform hover:-translate-y-1 cursor-pointer ${isSelected
                                        ? 'border-violet-500 ring-1 ring-violet-500/20 bg-violet-50/5 dark:bg-violet-950/5 shadow-md shadow-violet-500/5'
                                        : 'border-slate-100 dark:border-slate-700/60 hover:border-violet-400/60'
                                    }`}
                                >
                                    <div className="p-4 flex-grow">
                                        <div className="flex justify-between items-start mb-3 gap-2">
                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center gap-1.5 mb-0.5">
                                                    <input
                                                        type="checkbox"
                                                        checked={isSelected}
                                                        onChange={() => {}}
                                                        onClick={e => e.stopPropagation()}
                                                        className="form-checkbox text-violet-500 rounded cursor-pointer shrink-0"
                                                    />
                                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest whitespace-nowrap">Room Number</span>
                                                </div>
                                                <h3 className="text-lg font-bold text-gray-800 dark:text-white leading-tight truncate">
                                                    {room.room_number || room.name || 'N/A'}
                                                </h3>
                                                <div className="mt-1 flex items-center">
                                                    {isCompany ? (
                                                        <span
                                                            className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border border-blue-200 dark:border-blue-500/30 uppercase tracking-wider max-w-[120px] truncate block"
                                                            title={room.company_id.company_name}
                                                        >
                                                            {room.company_id.company_name}
                                                        </span>
                                                    ) : (
                                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 border border-amber-200 dark:border-amber-500/30 uppercase tracking-wider">
                                                            Owner Room
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                            <span className={`shrink-0 px-2 py-0.5 rounded-full text-[9px] font-bold border uppercase tracking-wider ${statusDetails.bg} ${statusDetails.text} ${statusDetails.border} whitespace-nowrap`}>
                                                {statusDetails.label}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                                                <div className="flex items-center gap-1.5 mb-0.5">
                                                    <BedDouble size={10} className="text-indigo-500" />
                                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Availability</span>
                                                </div>
                                                <p className="text-xs font-bold text-gray-700 dark:text-gray-200 ml-7">
                                                    {room.occupancy !== undefined ? (
                                                        <>
                                                            <span className={room.available_space === 0 ? 'text-amber-500' : 'text-emerald-500'}>
                                                                {room.available_space}
                                                            </span>
                                                            <span className="text-gray-400 mx-1">/</span>
                                                            <span>{room.occupancy}</span>
                                                        </>
                                                    ) : 'N/A'}
                                                </p>
                                            </div>
                                            <div className="bg-gray-50/50 dark:bg-gray-700/30 p-2.5 rounded-lg border border-gray-100/50 dark:border-gray-700/30">
                                                <div className="flex items-center gap-1.5 mb-0.5">
                                                    <Building2 size={10} className="text-amber-500" />
                                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">Floor</span>
                                                </div>
                                                <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate ml-7">
                                                    {room.floor ?? '—'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="px-4 pb-3 pt-0 flex items-center justify-center">
                                        <button
                                            onClick={e => {
                                                e.stopPropagation();
                                                navigate(`/client/rooms/${room.id || room._id}`,);
                                            }}
                                            className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors hover:underline"
                                        >
                                            <Eye size={11} />
                                            View Beds
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Pagination */}
            <div className="mt-4 border-t border-gray-200 dark:border-gray-800 pt-3.5 shrink-0 select-none">
                <PaginationClassic
                    totalItems={filteredRooms.length}
                    itemsPerPage={roomLimit}
                    currentPage={roomPage}
                    onPageChange={setRoomPage}
                />
            </div>
        </div>
    );
}
