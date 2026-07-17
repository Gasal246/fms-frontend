import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { getRooms } from '../../../features/rooms/roomAPI';
import { assignToCompanyThunk, getCompanyRooms, unassignFromCompanyThunk } from '../../../features/companies/companyThunk';
import { editContract } from '../../../features/contracts/contractThunk';
import { fetchTenants } from '../../../features/tenants/tenantAPI';
import { useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import RoomsFilters from '../../Rooms/components/List/RoomsFilters';
import DropdownClassic from '../../../components/DropdownClassic';
import { Search, Loader2, CheckCircle, AlertCircle, RefreshCw, ArrowLeft } from 'lucide-react';
import { useToast } from '../../../context/ToastContext';
import RoomsSkeleton from '../../Rooms/components/List/RoomsSkeleton';
import { BedDouble, Building2, Eye } from 'lucide-react';
import ModalBasic from '../../../components/ModalBasic';

const SimpleRoomCard = ({ room, isSelected, onToggleSelect, onViewBeds, unassignMode, isOccupied }) => {
    return (
        <div
            onClick={(e) => {
                if (!unassignMode) onToggleSelect(room);
            }}
            className={`${!unassignMode ? 'cursor-pointer hover:border-violet-500 dark:hover:border-violet-500' : ''} rounded-2xl p-4 transition-all duration-305 border flex flex-col justify-between h-36 ${(!unassignMode && isSelected)
                    ? 'border-violet-500 ring-1 ring-violet-500/20 bg-violet-50/5 dark:bg-violet-950/5 shadow-md shadow-violet-500/5'
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                }`}
        >
            <div>
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                        {!unassignMode && (
                            <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => {}}
                                onClick={e => e.stopPropagation()}
                                className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer shrink-0"
                            />
                        )}
                        <span className="text-lg font-bold text-gray-900 dark:text-white leading-none">
                            {room.room_number || 'N/A'}
                        </span>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onViewBeds(room);
                            }}
                            className="text-[10px] font-semibold text-indigo-500 dark:text-indigo-400 hover:text-indigo-605 dark:hover:text-indigo-300 flex items-center gap-1 transition-colors hover:underline shrink-0 ml-1.5"
                            title="View Bed Details"
                        >
                            View Beds
                        </button>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-400">
                        Available
                    </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 truncate">
                    Floor {room?.floor ?? "N/A"}
                </p>
            </div>

            <div className="flex justify-between items-center mt-2 border-t border-gray-100 dark:border-gray-700 pt-2 text-xs">
                <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <BedDouble size={14} className="text-indigo-500" />
                    Beds: <strong className="text-gray-700 dark:text-gray-200">{room.available_space} / {room.occupancy || 0}</strong>
                </span>
                {!unassignMode && (
                    <span className={`text-[10px] font-bold uppercase tracking-wider ${isOccupied ? 'text-amber-500 dark:text-amber-400' : isSelected ? 'text-violet-600 dark:text-violet-400 font-extrabold' : 'text-slate-500 dark:text-slate-400 font-medium'}`}>
                        {isOccupied ? 'Occupied' : isSelected ? '✓ Selected' : 'Select'}
                    </span>
                )}
            </div>
        </div>
    );
};

const CompanyRoomsAssignView = ({ company, contractId, roomCount, unassignMode }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const toast = useToast();

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState(location.state?.searchTerm || '');
    const [selectedRoomsDetails, setSelectedRoomsDetails] = useState([]);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const selectedRooms = selectedRoomsDetails.map(r => String(r.id || r._id || ''));
    const [assigning, setAssigning] = useState(false);
    const [terminationReason, setTerminationReason] = useState('');
    const originalAssignedRooms = useRef([]);
    const [assignedRooms, setAssignedRooms] = useState([]);
    const [loadingAssigned, setLoadingAssigned] = useState(false);
    const [tenants, setTenants] = useState([]);

    // Filters
    const [campSelected, setCampSelected] = useState(location.state?.campSelected || 0);
    const [zoneSelected, setZoneSelected] = useState(location.state?.zoneSelected || 0);
    const [buildingSelected, setBuildingSelected] = useState(location.state?.buildingSelected || 0);
    const [selectedFloor, setSelectedFloor] = useState(location.state?.selectedFloor || 0);
    const [floorSearchTerm, setFloorSearchTerm] = useState(location.state?.floorSearchTerm || '');
    const [refreshTrigger, setRefreshTrigger] = useState(0);
    const [showOnlySelected, setShowOnlySelected] = useState(false);
 
    useEffect(() => {
        if (!contractId || contractId === 'unassigned') return;
        fetchTenants({ contract_id: contractId, limit: 1000 })
            .then(res => {
                const list = res?.data || res || [];
                setTenants(list);
            })
            .catch(err => console.error("Failed to load contract tenants:", err));
    }, [contractId, refreshTrigger]);
 
    const isRoomOccupied = useCallback((room) => {
        if (!room || !tenants) return false;
        const roomId = String(room.id || room._id || '');
        return tenants.some(t => {
            if (!t.allocation_status) return false;
            const tenantRoomId = t.room_id?._id || t.room_id?.id || t.room_id;
            return tenantRoomId && String(tenantRoomId) === roomId;
        });
    }, [tenants]);

    const handleViewBeds = (room) => {
        navigate(location.pathname + location.search, {
            state: {
                ...location.state,
                selectedRoomsDetails,
                searchTerm,
                campSelected,
                zoneSelected,
                buildingSelected,
                selectedFloor,
                floorSearchTerm
            },
            replace: true
        });
        navigate(`/client/rooms/${room.id || room._id}`, { state: { roomNumber: room.room_number } });
    };

    useEffect(() => {
        if (!contractId || contractId === 'unassigned' || !company) return;
        const companyId = company.id || company._id;
        
        setLoadingAssigned(true);
        dispatch(getCompanyRooms({ companyId, params: { contract_id: contractId } }))
            .unwrap()
            .then(data => {
                const list = Array.isArray(data) ? data : (data?.items || []);
                originalAssignedRooms.current = list;
                setAssignedRooms(list);
                
                if (location.state?.selectedRoomsDetails) {
                    setSelectedRoomsDetails(location.state.selectedRoomsDetails);
                } else {
                    setSelectedRoomsDetails(list);
                }

                if (unassignMode) {
                    setRooms(list);
                    setLoading(false);
                }
            })
            .catch(err => {
                console.error("Failed to load current allocations:", err);
            })
            .finally(() => {
                setLoadingAssigned(false);
            });
    }, [dispatch, contractId, company, unassignMode, location.state?.selectedRoomsDetails, refreshTrigger]);

    const floorOptions = React.useMemo(() => {
        const baseOptions = [
            { id: 0, value: 'All Floors' },
            { id: 1, value: '00' },
            { id: 2, value: '01' },
            { id: 3, value: '02' },
            { id: 4, value: '03' },
        ];
        let nextIdCounter = 5;
        if (floorSearchTerm && !baseOptions.some(f => String(f.value).toLowerCase() === String(floorSearchTerm).toLowerCase())) {
            baseOptions.push({ id: nextIdCounter++, value: floorSearchTerm });
        }
        return baseOptions;
    }, [floorSearchTerm]);

    const [statusFilter, setStatusFilter] = useState('Available');
    const [roomTypeFilter, setRoomTypeFilter] = useState('All');
    const [roomStatusFilter, setRoomStatusFilter] = useState('All');
    const [companySelected, setCompanySelected] = useState('all');
    const [nationalitySelected, setNationalitySelected] = useState('');
    const [stateSelected, setStateSelected] = useState('');

    const requiredCount = parseInt(roomCount) || 0;

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [loadingMore, setLoadingMore] = useState(false);

    const displayRooms = useMemo(() => {
        if (!showOnlySelected) return rooms;
        return selectedRoomsDetails;
    }, [rooms, selectedRoomsDetails, showOnlySelected]);

    const isAllVisibleSelected = useMemo(() => {
        if (rooms.length === 0) return false;
        return rooms.every(room => selectedRooms.includes(String(room.id || room._id || '')));
    }, [rooms, selectedRooms]);

    const handleSelectAll = () => {
        if (isAllVisibleSelected) {
            // Unselect all visible rooms (unless occupied)
            const visibleIds = rooms.map(room => String(room.id || room._id || ''));
            setSelectedRoomsDetails(prev => prev.filter(room => {
                const rId = String(room.id || room._id || '');
                if (visibleIds.includes(rId)) {
                    if (isRoomOccupied(room)) return true; // keep occupied
                    return false; // unselect
                }
                return true; // keep others
            }));
        } else {
            // Select all visible rooms up to requiredCount
            const newSelections = [...selectedRoomsDetails];
            for (const room of rooms) {
                const rId = String(room.id || room._id || '');
                const alreadySelected = newSelections.some(r => String(r.id || r._id || '') === rId);
                if (!alreadySelected) {
                    if (!unassignMode && requiredCount > 0 && newSelections.length >= requiredCount) {
                        toast.warning(`Reached limit of ${requiredCount} rooms. Some rooms were not selected.`);
                        break;
                    }
                    newSelections.push(room);
                }
            }
            setSelectedRoomsDetails(newSelections);
        }
    };

    const fetchAvailableRooms = useCallback(async (pageNum = 1, isLoadMore = false) => {
        try {
            if (isLoadMore) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }
            if (unassignMode) {
                // In unassign mode, we don't fetch new available rooms. We just filter the originally assigned rooms locally.
                const allAssigned = originalAssignedRooms.current || [];
                const filtered = allAssigned.filter(r => {
                    const matchSearch = searchTerm ? (
                        r.room_number?.toString().toLowerCase().includes((searchTerm || '').toLowerCase()) ||
                        r.building_id?.name?.toLowerCase().includes((searchTerm || '').toLowerCase())
                    ) : true;
                    const isValSelected = (val) => val && val !== 0 && val !== '0';
                    const checkMatch = (roomVal, selectedVal) => {
                        if (!isValSelected(selectedVal)) return true;
                        if (!roomVal) return false;
                        const rId = typeof roomVal === 'object' ? (roomVal._id || roomVal.id) : roomVal;
                        return String(rId) === String(selectedVal);
                    };

                    const matchCamp = checkMatch(r.camp_id, campSelected);
                    const matchZone = checkMatch(r.zone_id, zoneSelected);
                    const matchBuilding = checkMatch(r.building_id, buildingSelected);

                    const expectedFloor = (selectedFloor && String(selectedFloor) !== '0')
                        ? floorOptions.find(f => String(f.id) === String(selectedFloor))?.value
                        : undefined;

                    let matchFloor = true;
                    if (expectedFloor !== undefined) {
                        if (r.floor == null) {
                            matchFloor = false;
                        } else {
                            const numR = Number(r.floor);
                            const numE = Number(expectedFloor);
                            if (!isNaN(numR) && !isNaN(numE)) {
                                matchFloor = numR === numE;
                            } else {
                                matchFloor = String(r.floor).toLowerCase() === String(expectedFloor).toLowerCase();
                            }
                        }
                    }

                    return matchSearch && matchCamp && matchZone && matchBuilding && matchFloor;
                });

                const limit = 15;
                const startIndex = (pageNum - 1) * limit;
                const paginated = filtered.slice(startIndex, startIndex + limit);

                if (isLoadMore) {
                    setRooms(prev => [...prev, ...paginated]);
                } else {
                    setRooms(paginated);
                }
                setTotalPages(Math.ceil(filtered.length / limit) || 1);
                setPage(pageNum);
                return;
            }

            const params = {
                status: 1,
                limit: 15,
                page: pageNum,
                company_id: "unassigned",
                search: searchTerm || undefined,
                room_number: searchTerm || undefined,
                camp_id: (campSelected && String(campSelected) !== '0') ? campSelected : undefined,
                zone_id: (zoneSelected && String(zoneSelected) !== '0') ? zoneSelected : undefined,
                building_id: (buildingSelected && String(buildingSelected) !== '0') ? buildingSelected : undefined,
                floor: (selectedFloor && String(selectedFloor) !== '0') ? floorOptions.find(f => String(f.id) === String(selectedFloor))?.value : undefined
            };
            const data = await getRooms(params);
            if (isLoadMore) {
                setRooms(prev => [...prev, ...(data.items || [])]);
            } else {
                setRooms(data.items || []);
            }
            setTotalPages(data.totalPages || 1);
            setPage(pageNum);
        } catch (error) {
            toast.error('Failed to fetch available rooms');
            console.error(error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [searchTerm, campSelected, zoneSelected, buildingSelected, selectedFloor, unassignMode, refreshTrigger, toast]);

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchAvailableRooms(1, false);
        }, 500);
        return () => clearTimeout(timeout);
    }, [fetchAvailableRooms]);

    const handleToggleSelect = (room) => {
        const roomId = String(room.id || room._id || '');
        const exists = selectedRoomsDetails.some(r => String(r.id || r._id || '') === roomId);
        if (exists) {
            if (isRoomOccupied(room)) {
                toast.error(`Room ${room.room_number || 'N/A'} is currently occupied by active tenants and cannot be unassigned.`);
                return;
            }
            setSelectedRoomsDetails(prev => prev.filter(r => String(r.id || r._id || '') !== roomId));
        } else {
            if (!unassignMode && requiredCount > 0 && selectedRoomsDetails.length >= requiredCount) {
                toast.error(`You can only select up to ${requiredCount} rooms for this contract.`);
                return;
            }
            setSelectedRoomsDetails(prev => [...prev, room]);
        }
    };

    const handleAssign = () => {
        if (!unassignMode && requiredCount > 0 && selectedRooms.length > requiredCount) {
            toast.error(`Please select up to ${requiredCount} rooms.`);
            return;
        }
        if (selectedRooms.length === 0) {
            toast.error('Please select at least 1 room to assign.');
            return;
        }
        setConfirmModalOpen(true);
    };

    const executeAssignment = async () => {
        try {
            setAssigning(true);
            const companyId = company.id || company._id;

            if (unassignMode) {
                // Always unassign ALL originally assigned rooms (not just the user selection)
                const allOriginalIds = originalAssignedRooms.current.map(r => r.id || r._id);
                if (allOriginalIds.length > 0) {
                    await dispatch(unassignFromCompanyThunk({
                        companyId,
                        data: { room_ids: allOriginalIds, tenant_ids: [], contract_id: contractId }
                    })).unwrap();
                }
                // Mark contract as Terminated (no longer soft-deleting it)
                await dispatch(editContract({ id: contractId, data: { status: 'Terminated', termination_reason: terminationReason } })).unwrap();
                toast.success('All rooms unassigned. Contract has been terminated.');
                navigate('/client/contracts');
            } else {
                await dispatch(assignToCompanyThunk({
                    companyId,
                    data: { room_ids: selectedRooms, tenant_ids: [], contract_id: contractId }
                })).unwrap();

                // If selected rooms is less than the original requiredCount, reduce contract room_count in backend
                if (selectedRooms.length < requiredCount) {
                    await dispatch(editContract({
                        id: contractId,
                        data: { room_count: selectedRooms.length }
                    })).unwrap();
                }

                toast.success('Rooms successfully assigned to the company.');
                navigate(`/client/contracts/edit/${contractId}`, { state: { assignment_completed: true } });
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to complete operation');
        } finally {
            setAssigning(false);
        }
    };

    return (
        <div className="flex flex-col h-full overflow-hidden p-5 md:p-8">
            <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-indigo-650 dark:text-gray-405 dark:hover:text-indigo-400 mb-3.5 uppercase tracking-wider self-start group transition-all"
            >
                <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" /> Back
            </button>
            {/* Top Banner */}
            <div className={`rounded-xl px-4 py-3 mb-4 flex items-center justify-between gap-3 border ${unassignMode ? 'bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900/40' : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700/60'}`}>
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {unassignMode ? (
                        <>Review assigned rooms before terminating the contract for <strong>{company.company_name || company.name}</strong></>
                    ) : (
                        <>Select up to <strong>{requiredCount}</strong> rooms for <strong>{company.company_name || company.name}</strong> (reducing room count is allowed, increasing is not)</>
                    )}
                </p>
                <div className="flex items-center gap-3">
                    {unassignMode ? (
                        <span className="text-sm font-semibold text-red-500 dark:text-red-400">
                            {originalAssignedRooms.current.length} assigned room(s)
                        </span>
                    ) : (
                        <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                            {selectedRooms.length}{requiredCount > 0 ? <span className="text-gray-400 dark:text-gray-500"> / {requiredCount}</span> : null}
                        </span>
                    )}
                    <button
                        onClick={handleAssign}
                        disabled={
                            unassignMode
                                ? assigning
                                : (selectedRooms.length > requiredCount || selectedRooms.length === 0 || assigning)
                        }
                        className={`px-4 py-1.5 text-white text-xs font-bold rounded-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 ${
                            unassignMode ? 'bg-red-500 hover:bg-red-600' : 'bg-indigo-600 hover:bg-indigo-700'
                        }`}
                    >
                        {assigning ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                        {unassignMode ? 'Confirm & Terminate' : 'Assign'}
                    </button>
                </div>
            </div>
            {/* Search Bar & Filters */}
            {!unassignMode && (
                <div className="mb-4 flex flex-col gap-3">
                    <div className="flex flex-col xl:flex-row gap-3 items-start xl:items-center w-full">
                        <div className="w-full relative group">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                                <Search className="text-gray-400" size={16} />
                            </div>
                            <input
                                type="text"
                                placeholder="Search rooms..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-505 font-medium shadow-sm outline-none focus:ring-2 focus:ring-gray-900/5 dark:focus:ring-white/5"
                            />
                        </div>
                        <div className="w-full xl:w-48 shrink-0">
                            <DropdownClassic
                                options={floorOptions}
                                selected={selectedFloor}
                                setSelected={setSelectedFloor}
                                hasSearch={true}
                                onSearchChange={setFloorSearchTerm}
                            />
                        </div>
                        <button
                            onClick={() => {
                                setRefreshTrigger(prev => prev + 1);
                                toast.success("Refreshing data...");
                            }}
                            className="p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm text-gray-500 hover:text-indigo-605 transition-colors shrink-0 flex items-center justify-center cursor-pointer"
                            title="Refresh data"
                        >
                            <RefreshCw size={18} className={(loading || loadingAssigned) ? 'animate-spin' : ''} />
                        </button>
                    </div>

                    <RoomsFilters
                        selectedStatus={statusFilter}
                        setSelectedStatus={setStatusFilter}
                        selectedType={roomTypeFilter}
                        setSelectedType={setRoomTypeFilter}
                        campSelected={campSelected}
                        setCampSelected={setCampSelected}
                        zoneSelected={zoneSelected}
                        setZoneSelected={setZoneSelected}
                        buildingSelected={buildingSelected}
                        setBuildingSelected={setBuildingSelected}
                        companySelected={companySelected}
                        setCompanySelected={setCompanySelected}
                        roomStatusFilter={roomStatusFilter}
                        setRoomStatusFilter={setRoomStatusFilter}
                        nationalitySelected={nationalitySelected}
                        setNationalitySelected={setNationalitySelected}
                        stateSelected={stateSelected}
                        setStateSelected={setStateSelected}
                        hideStatusTabs={true}
                        hideNationalityFilter={true}
                        hideStatusFilter={true}
                        hideCompanyFilter={true}
                    />
                </div>            )}

            {/* Rooms Grid */}
            <div className="flex-1 overflow-y-auto min-h-0 pr-2 pb-6">
                {/* Currently Assigned Rooms Section */}
                {assignedRooms.length > 0 && (
                    <div className="bg-white dark:bg-gray-800/40 border border-gray-200 dark:border-gray-700/60 rounded-2xl p-6 mb-8 shadow-xs">
                        <div className="flex items-center gap-2 mb-4">
                            <CheckCircle size={16} className="text-emerald-500" />
                            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                {unassignMode ? "Active Assigned Rooms (Will all be released)" : "Currently Assigned Rooms (Toggle to Keep/Remove)"}
                            </h3>
                        </div>
                        {loadingAssigned ? (
                            <div className="flex items-center justify-center py-4">
                                <Loader2 size={16} className="animate-spin text-violet-500" />
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                                {assignedRooms.map(room => (
                                    <SimpleRoomCard
                                        key={room.id || room._id}
                                        room={room}
                                        isSelected={selectedRooms.includes(String(room.id || room._id || ''))}
                                        onToggleSelect={handleToggleSelect}
                                        onViewBeds={handleViewBeds}
                                        unassignMode={unassignMode}
                                        isOccupied={isRoomOccupied(room)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {!unassignMode && (
                    <>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 shrink-0 select-none">
                            <div className="flex items-center gap-2">
                                <Building2 size={16} className="text-gray-400" />
                                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                    {showOnlySelected ? "Selected Rooms to Assign" : "Available Rooms to Assign"}
                                </h3>
                            </div>

                            <div className="flex items-center gap-4 text-xs font-semibold font-sans">
                                <div className="flex items-center gap-2">
                                    <input
                                        type="checkbox"
                                        id="show-only-selected-checkbox"
                                        checked={showOnlySelected}
                                        onChange={e => { setShowOnlySelected(e.target.checked); }}
                                        className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                                    />
                                    <label htmlFor="show-only-selected-checkbox" className="cursor-pointer select-none text-slate-700 dark:text-slate-300">
                                        Show only selected rooms
                                    </label>
                                </div>

                                {!showOnlySelected && (
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="checkbox"
                                            id="select-all-rooms-checkbox"
                                            checked={isAllVisibleSelected}
                                            onChange={handleSelectAll}
                                            className="form-checkbox text-violet-500 border-slate-300 dark:border-slate-500 rounded cursor-pointer"
                                        />
                                        <label htmlFor="select-all-rooms-checkbox" className="cursor-pointer select-none text-slate-700 dark:text-slate-300">
                                            Select All
                                        </label>
                                    </div>
                                )}
                            </div>
                        </div>

                        {loading && !showOnlySelected && rooms.length === 0 ? (
                            <RoomsSkeleton />
                        ) : displayRooms.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                                <AlertCircle size={48} className="mb-4 opacity-50" />
                                <p className="font-medium text-lg text-gray-650 dark:text-gray-300">
                                    {showOnlySelected ? "No rooms selected" : "No available rooms found"}
                                </p>
                                <p className="text-sm mt-1 text-center">
                                    {showOnlySelected ? "Select rooms first or turn off the checkbox to see available rooms" : "Try adjusting your search query"}
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
                                    {displayRooms.map(room => (
                                        <SimpleRoomCard
                                            key={room.id || room._id}
                                            room={room}
                                            isSelected={selectedRooms.includes(String(room.id || room._id || ''))}
                                            onToggleSelect={handleToggleSelect}
                                            onViewBeds={handleViewBeds}
                                            unassignMode={unassignMode}
                                            isOccupied={isRoomOccupied(room)}
                                        />
                                    ))}
                                </div>

                                {!showOnlySelected && page < totalPages && (
                                    <div className="flex justify-center pt-4">
                                        <button
                                            onClick={() => fetchAvailableRooms(page + 1, true)}
                                            disabled={loadingMore}
                                            className="px-6 py-2.5 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-bold rounded-xl transition-all shadow-sm flex items-center gap-2 disabled:opacity-50"
                                        >
                                            {loadingMore && <Loader2 size={16} className="animate-spin" />}
                                            Load More
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </>
                )}
            </div>

            {/* Confirmation Modal */}
            <ModalBasic
                id="confirm-assign-modal"
                title={unassignMode ? 'Confirm Termination' : 'Review Selected Rooms'}
                modalOpen={confirmModalOpen}
                setModalOpen={setConfirmModalOpen}
            >
                <div className="p-6">
                    <div className="space-y-4">
                        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                            {unassignMode ? (
                                <>You are about to <strong className="text-red-600 dark:text-red-400">terminate</strong> this contract and release all currently assigned rooms. This action cannot be undone.</>
                            ) : (
                                <>You are about to assign the following <strong>{selectedRooms.length}</strong> room(s) to <strong>{company.company_name || company.name}</strong>. Please review the selected room list before proceeding:</>
                            )}
                        </p>

                        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-xl border border-gray-150 dark:border-gray-800 max-h-48 overflow-y-auto">
                            <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                                {unassignMode ? 'Assigned Rooms to be Released' : 'Selected Rooms'}
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {selectedRoomsDetails.length > 0 ? selectedRoomsDetails.map(room => (
                                    <span key={room.id || room._id} className="px-2.5 py-1 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-lg text-xs font-bold border border-gray-200 dark:border-gray-700 shadow-xs">
                                        Room {room.room_number}
                                    </span>
                                )) : (
                                    <span className="text-xs italic text-gray-400 dark:text-gray-500">All rooms will be unassigned</span>
                                )}
                            </div>
                        </div>

                        <div className={`flex items-start gap-2.5 p-3 rounded-xl text-xs font-medium border ${unassignMode ? 'bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/40 text-red-700 dark:text-red-400' : 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-700 dark:text-amber-400'}`}>
                            <AlertCircle size={15} className="shrink-0 mt-0.5" />
                            <span>
                                {unassignMode
                                    ? 'This will terminate the contract and release all rooms. This action cannot be undone.'
                                    : 'Review the room assignment changes before confirming. Deselected rooms will be unassigned from this contract.'}
                            </span>
                        </div>

                        {unassignMode && (
                            <div className="mt-4">
                                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2">
                                    Termination Reason <span className="text-gray-400 font-normal">(Optional)</span>
                                </label>
                                <textarea
                                    value={terminationReason}
                                    onChange={(e) => setTerminationReason(e.target.value)}
                                    placeholder="Enter the reason for contract termination..."
                                    className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 outline-none transition-all resize-none min-h-[80px]"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-gray-700">
                        <button
                            type="button"
                            onClick={() => setConfirmModalOpen(false)}
                            className="px-4 py-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={() => { setConfirmModalOpen(false); executeAssignment(); }}
                            disabled={assigning}
                            className={`px-4 py-2 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 shadow-sm active:scale-95 ${unassignMode ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-600 hover:bg-emerald-700'}`}
                        >
                            {assigning ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle size={14} />}
                            {unassignMode ? 'Confirm & Terminate' : 'Confirm & Assign'}
                        </button>
                    </div>
                </div>
            </ModalBasic>
        </div>
    );
};

export default CompanyRoomsAssignView;
