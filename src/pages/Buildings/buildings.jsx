import { MapPin, Plus, Search, RotateCcw } from 'lucide-react';
import BuildingSection from './components/BuildingSection';
import BuildingFilters from './components/BuildingFilters';
import BuildingSkeleton from './components/BuildingsSkeleton';
import { useDispatch, useSelector } from 'react-redux';
import PaginationClassic from '../../components/PaginationClassic';
import { setFilters, clearFilters } from '../../features/buildings/buildingSlice';
import { useState, useCallback, useEffect } from 'react';
import { fetchBuildings, fetchBuildingsSummary } from '../../features/buildings/buildingThunk';

// Page level component
const Buildings = () => {
    const dispatch = useDispatch();
    const buildingsSlice = useSelector((state) => state.buildings);
    const filters = buildingsSlice.filters || {
        searchTerm: '',
        campSelected: 0,
        zoneSelected: 0,
        currentPage: 1,
    };

    const { summary: buildingsData, summaryStatus: buildingsStatus, total: reduxTotal } = buildingsSlice;
    const { searchTerm, campSelected, zoneSelected, currentPage } = filters;

    const isLoading = buildingsStatus === 'loading';
    // Remove local state for buildingsData as it's now in Redux
    const { camps } = useSelector((state) => state.camps);
    const { zones } = useSelector((state) => state.zones);

    const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
    const totalItems = reduxTotal;
    const itemsPerPage = 10;

    const currentCamp = camps.find(c => (c.id || c._id) === campSelected);
    const currentZone = zones.find(z => (z.id || z._id) === zoneSelected);

    const setSearchTerm = useCallback((val) => setLocalSearchTerm(val), []);
    const setCampSelected = useCallback((val) => {
        if (val !== campSelected) {
            dispatch(setFilters({ campSelected: val, zoneSelected: 0, currentPage: 1 }));
        }
    }, [dispatch, campSelected]);

    const setZoneSelected = useCallback((val) => {
        if (val !== zoneSelected) {
            dispatch(setFilters({ zoneSelected: val, currentPage: 1 }));
        }
    }, [dispatch, zoneSelected]);

    const setCurrentPage = useCallback((val) => dispatch(setFilters({ currentPage: val })), [dispatch]);

    // Sync local input with Redux search term (e.g. when filters are cleared)
    useEffect(() => {
        setLocalSearchTerm(searchTerm);
    }, [searchTerm]);

    // Debounce search input and update Redux filters
    useEffect(() => {
        if (localSearchTerm === searchTerm) return;

        const handler = setTimeout(() => {
            dispatch(setFilters({ searchTerm: localSearchTerm, currentPage: 1 }));
        }, 500);

        return () => clearTimeout(handler);
    }, [localSearchTerm, searchTerm, dispatch]);

    const fetchData = useCallback(async () => {
        try {
            const params = {
                camp_id: campSelected || undefined,
                zone_id: zoneSelected || undefined,
                building_name: searchTerm || undefined,
                page: currentPage,
                limit: itemsPerPage
            };
            dispatch(fetchBuildingsSummary(params));
        } catch (error) {
            console.error("Error fetching occupancy summary:", error);
        }
    }, [dispatch, campSelected, zoneSelected, searchTerm, currentPage, itemsPerPage]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <div className="min-h-screen transition-colors duration-200 font-sans">
            <div className="max-w-[1920px] mx-auto p-6 md:p-8">
                {/* Zone Header */}
                <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                                {currentCamp?.camp_name?.toUpperCase() || "All Buildings".toUpperCase()}
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium mt-1">
                                Manage and monitor building occupancies across your assigned zones.
                            </p>
                        </div>
                    </div>

                </div>

                <div className="sticky top-0 z-20 backdrop-blur-md -mx-6 md:-mx-8 px-6 md:px-8 py-2 mb-6 border-b border-gray-200/60 dark:border-gray-700/40 transition-all duration-300">
                    <div className="flex flex-col xl:flex-row gap-4 justify-between items-start xl:items-center w-full">
                        <BuildingFilters
                            campSelected={campSelected}
                            setCampSelected={setCampSelected}
                            zoneSelected={zoneSelected}
                            setZoneSelected={setZoneSelected}
                        />

                        <div className="flex items-center gap-3 w-full xl:w-auto justify-end">
                            <div className="relative group w-full sm:w-auto">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 p-1.5 bg-gray-50 dark:bg-gray-700/40 rounded-lg transition-colors">
                                    <Search size={16} className="text-gray-400" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search by building name"
                                    value={localSearchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full sm:w-64 pl-14 pr-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm hover:shadow-md focus:ring-4 focus:ring-gray-900/5 dark:focus:ring-white/5"
                                />
                            </div>

                            <button
                                onClick={() => {
                                    dispatch(clearFilters());
                                }}
                                className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700/60 shadow-sm hover:shadow-md hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all group active:scale-95 shrink-0"
                                title="Reset and Refresh"
                            >
                                <RotateCcw size={18} className={`text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 transition-colors ${isLoading ? 'animate-spin' : ''}`} />
                            </button>
                        </div>
                    </div>
                </div>

                {isLoading && buildingsData.length === 0 ? (
                    <BuildingSkeleton />
                ) : (
                    <div className={`transition-opacity duration-300`}>
                        <div className="flex flex-col animate-fade-in">
                            {buildingsData.length > 0 && buildingsData.map((building) => (
                                <BuildingSection key={building.id} building={building} />
                            ))}

                            {/* Pagination Section */}
                            {buildingsData.length > 0 && (
                                <div className="mt-12 py-8 border-t border-gray-100 dark:border-gray-800">
                                    <PaginationClassic
                                        totalItems={totalItems || buildingsData.length}
                                        itemsPerPage={itemsPerPage}
                                        currentPage={currentPage}
                                        onPageChange={(page) => setCurrentPage(page)}
                                    />
                                </div>
                            )}

                            {buildingsData.length === 0 && (
                                <div className="flex flex-col items-center justify-center py-24 text-center">
                                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                        <Search className="text-gray-400" size={32} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">No buildings found</h3>
                                    <p className="text-gray-500 dark:text-gray-400 mt-2">Try adjusting your filters or search terms.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Buildings;
