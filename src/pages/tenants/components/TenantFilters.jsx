import React, { memo } from 'react';
import { Search, Plus, List, LayoutGrid, X, SlidersHorizontal } from 'lucide-react';
import DropdownClassic from '../../../components/DropdownClassic';
import { usePermissions } from '../../../hooks/usePermissions';

const TenantFilters = memo(({
    searchQuery, onSearchChange,
    filterSite, filterZone, filterBuilding, filterRoom, filterStatus, filterCompany,
    onSiteChange, onZoneChange, onBuildingChange, onRoomChange, onStatusChange, onCompanyChange, onClearFilters,
    sites, zones, buildings, rooms, companies = [],
    viewMode, onViewModeChange,
    onAddTenant,
    hideSearch = false,
}) => {
    const { isZoneCoordinator } = usePermissions();
    const hasActiveFilters = filterSite || filterZone || filterBuilding || filterRoom || (filterStatus !== null && filterStatus !== undefined) || filterCompany;

    // Convert options to match DropdownClassic format (id, value)
    // id: null  → "All ..." (clear the filter)
    // id: string → ObjectId to filter by
    const siteOptions = [{ id: null, value: 'All Sites' }, ...sites.map(s => ({ id: s.id, value: s.name }))];
    const zoneOptions = [{ id: null, value: 'All Zones' }, ...zones.map(z => ({ id: z.id, value: z.name }))];
    const buildingOptions = [{ id: null, value: 'All Buildings' }, ...buildings.map(b => ({ id: b.id, value: b.name }))];
    const roomOptions = [{ id: null, value: 'All Rooms' }, ...rooms.map(r => ({ id: r.id, value: r.name }))];
    const statusOptions = [
        { id: null, value: 'All Statuses' },
        { id: 1, value: 'Active' },
        { id: 4, value: 'Deactivated' },
        { id: 5, value: 'Unverified' }
    ];
    const companyOptions = [
        { id: null, value: 'All Companies' },
        ...companies.map(c => ({ id: c.id || c._id, value: c.company_name || c.name || 'Unnamed' }))
    ];

    return (
        <div className={`flex flex-col lg:flex-row gap-4 items-start lg:items-center w-full ${hideSearch ? 'justify-start' : 'justify-between'}`}>
            {/* Left Side: Search (Only if not hidden) */}
            {!hideSearch && (
                <div className="w-full lg:w-auto relative group">
                    <div className="absolute left-3.5 top-1/2 -translate-y-1/2 p-1 bg-gray-50 dark:bg-gray-700/40 rounded-lg">
                        <Search className="text-gray-400" size={14} />
                    </div>
                    <input
                        type="text"
                        placeholder="Search by tenant name..."
                        value={searchQuery}
                        onChange={e => onSearchChange(e.target.value)}
                        className="w-full lg:w-64 2xl:w-80 pl-11 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 transition-all font-medium shadow-sm focus:ring-2 focus:ring-violet-500/10"
                    />
                </div>
            )}

            {/* Right Side: Filters and Actions */}
            <div className={`flex flex-col sm:flex-row items-center gap-3 w-full ${hideSearch ? '' : 'lg:w-auto'}`}>
                {/* Dropdowns Wrapper */}
                <div className="grid grid-cols-2 md:flex md:flex-wrap items-center gap-2 w-full sm:w-auto">
                    {!isZoneCoordinator && (
                        <>
                            <DropdownClassic
                                options={siteOptions}
                                selected={filterSite}
                                setSelected={(id) => onSiteChange(id)}
                            />
                            <DropdownClassic
                                options={zoneOptions}
                                selected={filterZone}
                                setSelected={(id) => onZoneChange(id)}
                            />
                        </>
                    )}

                    <DropdownClassic
                        options={buildingOptions}
                        selected={filterBuilding}
                        setSelected={(id) => onBuildingChange(id)}
                    />

                    <DropdownClassic
                        options={roomOptions}
                        selected={filterRoom}
                        setSelected={(id) => onRoomChange(id)}
                        hasSearch={true}
                        maxHeight="max-h-48"
                    />

                    <DropdownClassic
                        options={statusOptions}
                        selected={filterStatus}
                        setSelected={(id) => onStatusChange(id)}
                    />

                    <DropdownClassic
                        options={companyOptions}
                        selected={filterCompany}
                        setSelected={(id) => onCompanyChange(id)}
                        hasSearch={true}
                    />
                </div>

                {/* Clear and View Mode Actions */}
                <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end md:justify-start shrink-0">
          

                    <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-1 hidden lg:block"></div>

                    <div className="flex items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-lg p-0.5">
                        <button
                            onClick={() => onViewModeChange('list')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'list' ? 'bg-gray-100 dark:bg-gray-700 text-violet-500 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <List size={16} />
                        </button>
                        <button
                            onClick={() => onViewModeChange('tiles')}
                            className={`p-1.5 rounded-md transition-all ${viewMode === 'tiles' ? 'bg-gray-100 dark:bg-gray-700 text-violet-500 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                        >
                            <LayoutGrid size={16} />
                        </button>
                    </div>

                    {onAddTenant && (
                        <button
                            onClick={onAddTenant}
                            className="btn-sm bg-violet-500 hover:bg-violet-600 text-white gap-2 px-3 h-[38px] whitespace-nowrap"
                        >
                            <Plus size={16} />
                            <span className="hidden lg:inline">Add Tenant</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
});

TenantFilters.displayName = 'TenantFilters';

export default TenantFilters;
