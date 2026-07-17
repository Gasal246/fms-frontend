import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
import { Plus, Search, Bell, Mail, Sliders, RotateCcw, ArrowLeft } from 'lucide-react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import RoomsFilters from './components/List/RoomsFilters';
import RoomCard from './components/List/RoomCard';
import RoomsSkeleton from './components/List/RoomsSkeleton';
import PaginationClassic from '../../components/PaginationClassic';
import RoomCrating from './components/RoomCrating';
import DropdownClassic from '../../components/DropdownClassic';
import ModalBasic from '../../components/ModalBasic';
import RoomEditForm from './components/RoomEditForm';
import RoomDetail from './components/List/RoomDetail';
import { fetchCountryStates } from '../../features/country_states/countryStatesThunk';

// Hooks
import { usePermissions } from '../../hooks/usePermissions';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRooms, updateRoom, createRoom } from '../../features/rooms/roomThunk';
import { clearFilters, setFilters } from '../../features/rooms/roomSlice';
import { useToast } from '../../context/ToastContext';

const Rooms = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const navType = useNavigationType();
    const toast = useToast();
    const { canEditRooms } = usePermissions();
    const roomsSlice = useSelector((state) => state.rooms);
    const { role, userId } = useSelector((state) => state.auth);


    const filters = roomsSlice.filters || {
        searchTerm: '',
        roomId: '',
        statusFilter: 'All',
        campSelected: 0,
        zoneSelected: 0,
        buildingSelected: 0,
        selectedFloor: 0,
        currentPage: 1,
        nationalitySelected: '',
        stateSelected: ''
    };

    const {
        searchTerm,
        roomId,
        statusFilter,
        roomTypeFilter,
        roomStatusFilter,
        campSelected,
        zoneSelected,
        buildingSelected,
        selectedFloor,
        currentPage,
        nationalitySelected,
        stateSelected
    } = filters;

    const campsSlice = useSelector((state) => state.camps);
    const zonesSlice = useSelector((state) => state.zones);
    const buildingsSlice = useSelector((state) => state.buildings);

    const { rooms = [], total = 0, status: roomsStatus, error } = roomsSlice;
    const { camps = [], status: campsStatus } = campsSlice;
    const { zones = [], status: zonesStatus } = zonesSlice;
    const { buildings = [], status: buildingsStatus } = buildingsSlice;
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
    const [companySelected, setCompanySelected] = useState('all');

    const isLoading = roomsStatus === 'loading';

    // Global persistence setters - wrapped in useCallback to prevent infinite loops in child effects
    const setSearchTerm = useCallback((val) => dispatch(setFilters({ searchTerm: val })), [dispatch]);
    const setStatusFilter = useCallback((val) => dispatch(setFilters({ statusFilter: val })), [dispatch]);
    const setRoomTypeFilter = useCallback((val) => dispatch(setFilters({ roomTypeFilter: val })), [dispatch]);
    const setRoomStatusFilter = useCallback((val) => dispatch(setFilters({ roomStatusFilter: val })), [dispatch]);
    const setCampSelected = useCallback((val) => dispatch(setFilters({ campSelected: val })), [dispatch]);
    const setZoneSelected = useCallback((val) => dispatch(setFilters({ zoneSelected: val })), [dispatch]);
    const setBuildingSelected = useCallback((val) => dispatch(setFilters({ buildingSelected: val })), [dispatch]);
    const setSelectedFloor = useCallback((val) => dispatch(setFilters({ selectedFloor: val })), [dispatch]);
    const setNationalitySelected = useCallback((val) => dispatch(setFilters({ nationalitySelected: val })), [dispatch]);
    const setStateSelected = useCallback((val) => dispatch(setFilters({ stateSelected: val })), [dispatch]);
    const setCurrentPage = useCallback((val) => dispatch(setFilters({ currentPage: val })), [dispatch]);

    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const building_name_param = searchParams.get('building_name');
    const floor_name_param = searchParams.get('floor_name');
    const limit = 10;

    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const triggerRefresh = () => setRefreshTrigger(prev => prev + 1);

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);

        return () => clearTimeout(handler);
    }, [searchTerm]);

    useEffect(() => {
        dispatch(fetchCountryStates());
    }, [dispatch]);

    const [modalOpen, setModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [autoManageBeds, setAutoManageBeds] = useState(false);
    const [form, setForm] = useState({});

    // Floor navigation state
    const [floorSearchTerm, setFloorSearchTerm] = useState('');

    const floorOptions = useMemo(() => {
        const baseOptions = [
            { id: 0, value: 'All' },
            { id: 1, value: '00' },
            { id: 2, value: '01' },
            { id: 3, value: '02' },
            { id: 4, value: '03' },
        ];

        const floorFromUrl = searchParams.get('floor');
        let nextIdCounter = Math.max(...baseOptions.map(f => f.id), 0) + 1;

        if (floorFromUrl && !baseOptions.some(f => String(f.value).toLowerCase() === String(floorFromUrl).toLowerCase())) {
            baseOptions.push({ id: nextIdCounter++, value: floorFromUrl });
        }

        if (floorSearchTerm && !baseOptions.some(f => String(f.value).toLowerCase() === String(floorSearchTerm).toLowerCase())) {
            baseOptions.push({ id: nextIdCounter++, value: floorSearchTerm });
        }

        return baseOptions;
    }, [location.search, floorSearchTerm]);

    const isFirstRender = useRef(true);
    const bId = searchParams.get('building_id');
    const floor = searchParams.get('floor');
    const roomNumber = searchParams.get('room_number');
    const urlRoomId = searchParams.get('room_id');
    const [isSyncedWithUrl, setIsSyncedWithUrl] = useState(!(bId || floor || roomNumber || urlRoomId));

    // Removed clear filters on mount to preserve pagination and filter state when returning from detail pages.

    // Reset sync state when URL params change
    useEffect(() => {
        setIsSyncedWithUrl(false);
    }, [bId, floor, roomNumber, urlRoomId]);


    // Sync URL params to Redux once per URL change
    useEffect(() => {
        if (isSyncedWithUrl) return;

        const updates = {
            buildingSelected: bId || 0,
            selectedFloor: 0
        };

        if (floor) {
            const floorIdx = floorOptions.find(f => f.value === floor)?.id;
            if (floorIdx !== undefined) updates.selectedFloor = floorIdx;
        }

        // Only overwrite/clear searchTerm and roomId on PUSH (fresh navigation from buildings/sidebar)
        if (navType === 'PUSH') {
            updates.searchTerm = roomNumber || '';
            updates.roomId = urlRoomId || '';
        } else {
            if (roomNumber) {
                updates.searchTerm = roomNumber;
            }
            if (urlRoomId) {
                updates.roomId = urlRoomId;
            }
        }

        dispatch(setFilters({ ...updates, currentPage: 1 }));
        setIsSyncedWithUrl(true);
    }, [isSyncedWithUrl, bId, floor, roomNumber, urlRoomId, floorOptions, dispatch, navType]);



    const initialFiltersRef = useRef({
        selectedFloor,
        campSelected,
        zoneSelected,
        buildingSelected,
        debouncedSearchTerm,
        nationalitySelected,
        stateSelected,
        roomId
    });

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return;
        }

        // Only reset to page 1 if the filters actually changed from their initial state
        const hasChanged =
            selectedFloor !== initialFiltersRef.current.selectedFloor ||
            campSelected !== initialFiltersRef.current.campSelected ||
            zoneSelected !== initialFiltersRef.current.zoneSelected ||
            buildingSelected !== initialFiltersRef.current.buildingSelected ||
            debouncedSearchTerm !== initialFiltersRef.current.debouncedSearchTerm ||
            nationalitySelected !== initialFiltersRef.current.nationalitySelected ||
            stateSelected !== initialFiltersRef.current.stateSelected ||
            roomId !== initialFiltersRef.current.roomId;

        if (hasChanged) {
            setCurrentPage(1);
            // Update ref to current values to avoid re-triggering for same state
            initialFiltersRef.current = {
                selectedFloor,
                campSelected,
                zoneSelected,
                buildingSelected,
                debouncedSearchTerm,
                nationalitySelected,
                stateSelected,
                roomId
            };
        }
    }, [selectedFloor, campSelected, zoneSelected, buildingSelected, debouncedSearchTerm, nationalitySelected, stateSelected, roomId, setCurrentPage]);

    useEffect(() => {
        if (!isSyncedWithUrl || isLoading) return;


        const floorValue = floorOptions.find(f => f.id === selectedFloor)?.value;

        // Use global filter state
        const params = {
            limit,
            page: currentPage,
            search: debouncedSearchTerm || undefined,
            room_number: debouncedSearchTerm || undefined,
            room_id: roomId || undefined,
            floor: (floorValue && floorValue !== 'All') ? floorValue : undefined,
            camp_id: campSelected || undefined,
            zone_id: zoneSelected || undefined,
            building_id: buildingSelected || undefined,
            status: (statusFilter !== 'All') ? statusFilter : undefined,
            room_status: (roomStatusFilter !== 'All') ? roomStatusFilter : undefined,
            nationality: nationalitySelected || undefined,
            country_state: stateSelected || undefined,
            ...(role?.role_slug === 'ROLE_COMPANY' && userId
                ? { company_id: userId }
                : (companySelected && companySelected !== 'all' ? { company_id: companySelected } : { company_id: 'all' }))
        };

        dispatch(fetchRooms(params));
    }, [dispatch, selectedFloor, currentPage, campSelected, zoneSelected, buildingSelected, companySelected, debouncedSearchTerm, statusFilter, roomStatusFilter, nationalitySelected, stateSelected, refreshTrigger, isSyncedWithUrl, roomId]);

    const handleEditSubmit = async (updatedRoom) => {
        try {
            await dispatch(updateRoom(updatedRoom)).unwrap();
            toast.success('Room updated successfully');
            setEditModalOpen(false);
            triggerRefresh();
        } catch (err) {
            toast.error(err?.message || 'Failed to update room');
            throw err;
        }
    };

    const handleCreateSubmit = async (newRoomData) => {
        try {
            const response = await dispatch(createRoom(newRoomData)).unwrap();
            toast.success('Room created successfully');
            setModalOpen(false);
            triggerRefresh();

            // Automatically open detail modal and trigger bed creation
            const newRoom = response?.room || response?.data || response;
            if (newRoom) {
                setSelectedRoom(newRoom);
                setAutoManageBeds(true);
                setDetailModalOpen(true);
            }
        } catch (err) {
            toast.error(err?.message || 'Failed to create room');
            throw err;
        }
    };

    const handleViewDetail = useCallback((room) => {
        setSelectedRoom(room);
        setDetailModalOpen(true);
    }, []);

    // Extract unique room types for the filter options
    const roomTypes = useMemo(() => {
        const types = new Set(rooms.map(r => r.room_type).filter(Boolean).filter(t => t.toLowerCase() !== 'malayalam'));
        return ['All', ...Array.from(types).sort()];
    }, [rooms]);

    // Client-side filtration for room types (since server doesn't handle it yet)
    const filteredRooms = useMemo(() => {
        if (!rooms) return [];

        return rooms.filter(room => {
            // Only apply room type filter on client side as it's not in server params
            const matchesType = roomTypeFilter === 'All' || room.room_type === roomTypeFilter;
            return matchesType;
        });
    }, [rooms, roomTypeFilter]);

    return (

        <div className="min-h-screen font-sans transition-colors duration-200">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* ... existing header code ... */}
                <div className="flex items-center gap-4 mb-2">
                    <button
                        onClick={() => navigate(-1)}
                        className="p-2 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                        title="Back"
                    >
                        <ArrowLeft size={18} className="text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors" />
                    </button>
                </div>
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all">

                    <div>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-gray-400 dark:text-gray-500 mb-2 uppercase tracking-widest">
                            <span className="hover:text-indigo-600 transition-colors cursor-pointer text-nowrap">
                                {camps.find(c => String(c.id || c._id) === String(campSelected))?.camp_name || 'Camp'}
                            </span>
                            <span className="opacity-30">/</span>
                            <span className="hover:text-indigo-600 transition-colors cursor-pointer text-nowrap">
                                {zones.find(z => String(z.id || z._id) === String(zoneSelected))?.zone_name || 'Zone'}
                            </span>
                            <span className="opacity-30">/</span>
                            <Link to="/client/buildings" className="hover:text-indigo-600 transition-colors cursor-pointer text-nowrap">
                                {buildings.find(b => String(b.id || b._id) === String(buildingSelected))?.building_name || building_name_param || 'Building'}
                            </Link>
                        </div>

                        <div className="flex items-center gap-3">
                            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                                {floor_name_param || 'Floor'}
                            </h1>
                            <div className="floor-dropdown-wrapper relative z-30">
                                <style>
                                    {`
                                        .floor-dropdown-wrapper .btn {
                                            min-width: 80px !important;
                                            padding-left: 0.75rem !important;
                                            padding-right: 0.75rem !important;
                                            font-size: 1.5rem !important;
                                            font-weight: 700 !important;
                                            color: #4f46e5 !important;
                                            border-radius: 0.75rem !important;
                                            border-color: #e2e8f0 !important;
                                            height: auto !important;
                                            background-color: white !important;
                                        }
                                        .dark .floor-dropdown-wrapper .btn {
                                            background-color: #0f172a !important;
                                            border-color: #1e293b !important;
                                            color: #6366f1 !important;
                                        }
                                    `}
                                </style>
                                <DropdownClassic
                                    options={floorOptions}
                                    selected={selectedFloor}
                                    setSelected={setSelectedFloor}
                                    hasSearch={true}
                                    onSearchChange={setFloorSearchTerm}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between w-full md:w-auto gap-2">
                        <button
                            onClick={() => {
                                // Clear URL parameters as well
                                navigate(location.pathname, { replace: true });

                                setDebouncedSearchTerm('');
                                setCompanySelected('all');
                                dispatch(clearFilters());
                                triggerRefresh();
                            }}

                            className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95"
                            title="Reset and Refresh"
                        >

                            <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors ${isLoading ? 'animate-spin' : ''}`} />
                        </button>
                        {canEditRooms && (
                            <button
                                onClick={() => setModalOpen(true)}
                                className="flex items-center gap-2 px-5 py-2.5 bg-gray-100 dark:bg-gray-800/50 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-xl transition-all duration-200 shadow-sm active:scale-95 group leading-none"
                            >
                                <Plus size={18} className="text-gray-500 dark:text-gray-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
                                <span className="font-bold text-[15px]">Add Room</span>
                            </button>
                        )}

                    </div>
                </div>

                {/* Sticky Search Bar Section */}
                <div className=" sticky top-0 z-20 backdrop-blur-md  -mx-6 md:-mx-8 px-6 md:px-8 py-3 mb-6 border-b border-gray-200/60 dark:border-gray-700/40 transition-all duration-300">
                    <div className="w-full max-w-md relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg transition-colors">
                            <Search className="text-gray-400" size={16} />
                        </div>
                        <input
                            type="text"
                            placeholder="Search rooms..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5 outline-none"
                        />
                    </div>
                </div>

                {/* Non-sticky Filtration Section */}
                <div className="mb-6 relative z-10">
                    <RoomsFilters
                        selectedStatus={statusFilter}
                        setSelectedStatus={setStatusFilter}
                        selectedType={roomTypeFilter}
                        setSelectedType={setRoomTypeFilter}
                        roomTypes={roomTypes}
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
                    />
                </div>

                {/* Rooms Content */}
                <div className="relative min-h-[400px]">
                    {isLoading && rooms.length === 0 ? (
                        <RoomsSkeleton />
                    ) : (
                        <div className={isLoading ? "opacity-50 pointer-events-none transition-opacity duration-300" : "transition-opacity duration-300"}>
                            {/* Rooms Grid */}
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6 animate-fade-in">
                                {filteredRooms.length > 0 && filteredRooms.map((room) => (
                                    <RoomCard
                                        key={room.id || room._id}
                                        room={room}
                                        onEdit={canEditRooms ? (r) => {
                                            setForm({ ...r });
                                            setEditModalOpen(true);
                                        } : null}
                                        onView={handleViewDetail}
                                    />
                                ))}
                            </div>

                            {/* Pagination Section */}
                            {rooms.length > 0 && (
                                <div className="mt-12 py-8 border-t border-gray-100 dark:border-gray-800">
                                    <PaginationClassic
                                        totalItems={roomTypeFilter === 'All' ? total : filteredRooms.length}
                                        itemsPerPage={limit}
                                        currentPage={roomTypeFilter === 'All' ? currentPage : 1}
                                        onPageChange={(page) => setCurrentPage(page)}
                                    />
                                </div>
                            )}

                            {filteredRooms.length === 0 && !isLoading && (
                                <div className="flex flex-col items-center justify-center py-24 text-center">
                                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                        <Search className="text-gray-400" size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">No rooms found</h3>
                                    <p className="text-gray-500 dark:text-gray-400 mt-2">Try adjusting your filters or search terms.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

            </div>

            <RoomCrating modalOpen={modalOpen} setModalOpen={setModalOpen} onSubmit={handleCreateSubmit} />

            <ModalBasic id="edit-room-modal" modalOpen={editModalOpen} setModalOpen={setEditModalOpen} title="Edit Room Details">
                <RoomEditForm
                    form={form}
                    setForm={setForm}
                    onSubmit={handleEditSubmit}
                    onCancel={() => setEditModalOpen(false)}
                />
            </ModalBasic>

            <ModalBasic
                id="detail-room-modal"
                modalOpen={detailModalOpen}
                setModalOpen={(val) => {
                    setDetailModalOpen(val);
                    if (!val) setAutoManageBeds(false);
                }}
                title="Detailed Information"
            >
                {selectedRoom && (
                    <RoomDetail
                        roomId={selectedRoom.id || selectedRoom._id}
                        companyId={selectedRoom.company_id}
                        autoManageBeds={autoManageBeds}
                        onAutoManageComplete={() => setAutoManageBeds(false)}
                    />
                )}
            </ModalBasic>
        </div>
    );
};

export default Rooms;