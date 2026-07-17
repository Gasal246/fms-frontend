import React, { useState, useEffect, useRef } from 'react';
import { } from 'lucide-react'; // Empty for now, or just remove if nothing left
import DropdownClassic from '../../../../components/DropdownClassic';
import { useDispatch, useSelector } from 'react-redux';
import { usePermissions } from '../../../../hooks/usePermissions';
import { fetchCamps } from '../../../../features/camps/campThunk';
import { fetchZones } from '../../../../features/zones/zoneThunk';
import { fetchBuildings } from '../../../../features/buildings/buildingThunk';
import { fetchStatuses } from '../../../../features/statuses/statusThunk';
import { getCompanies } from '../../../../features/companies/companyThunk';

const NATIONALITY_OPTIONS = [
    { id: '', value: 'Filter by Nationality' },
    { id: 'Emirati', value: 'Emirati' },
    { id: 'Indian', value: 'Indian' },
    { id: 'Pakistani', value: 'Pakistani' },
    { id: 'Egyptian', value: 'Egyptian' },
    { id: 'Filipino', value: 'Filipino' },
    { id: 'Nepalese', value: 'Nepalese' }
];

const RoomsFilters = ({
    selectedStatus,
    setSelectedStatus,
    selectedFloor,
    setSelectedFloor,
    campSelected,
    setCampSelected,
    zoneSelected,
    setZoneSelected,
    buildingSelected,
    setBuildingSelected,
    companySelected,
    setCompanySelected,
    selectedType,
    setSelectedType,
    roomTypes = [],
    roomStatusFilter,
    setRoomStatusFilter,
    nationalitySelected,
    setNationalitySelected,
    stateSelected,
    setStateSelected,
    hideStatusTabs,
    hideNationalityFilter,
    hideStatusFilter,
    hideCompanyFilter
}) => {
    const dispatch = useDispatch();
    const { isZoneCoordinator } = usePermissions();
    const { camps } = useSelector((state) => state.camps);
    const { zones } = useSelector((state) => state.zones);
    const { buildings } = useSelector((state) => state.buildings);
    const { statuses: serverStatuses } = useSelector((state) => state.statuses);
    const { companies } = useSelector((state) => state.companies || { companies: [] });
    const { countryStates } = useSelector((state) => state.countryStates || { countryStates: [] });

    const statuses = [
        { id: 'All', name: 'All' },
        { id: '1', name: 'Available' },
        { id: '2', name: 'Occupied' },
        { id: '0', name: 'Deactive' },
        { id: '3', name: 'Other' }
    ];

    useEffect(() => {
        dispatch(fetchCamps());
        dispatch(fetchStatuses());
        dispatch(getCompanies({ limit: 1000 }));
    }, [dispatch]);

    // Handle data fetching for cascading dropdowns (Camps -> Zones -> Buildings)
    useEffect(() => {
        const zoneParams = {};
        if (campSelected !== 0) zoneParams.camp_id = campSelected;
        dispatch(fetchZones(zoneParams));

        const buildingParams = { ...zoneParams };
        if (zoneSelected !== 0) buildingParams.zone_id = zoneSelected;
        dispatch(fetchBuildings(buildingParams));
    }, [dispatch, campSelected, zoneSelected]);

    // Map dynamic camps from API to dropdown options
    const dynamicCampOptions = [
        { id: 0, value: 'Filter by Camp' },
        ...camps.map((camp) => ({
            id: camp.id || camp._id,
            value: camp.camp_name || camp.name || 'Unnamed Camp',
        }))
    ];

    // Map dynamic zones from API to dropdown options
    const dynamicZoneOptions = [
        { id: 0, value: 'Filter by Zone' },
        ...zones.map((zone) => ({
            id: zone.id || zone._id,
            value: zone.zone_name || zone.name || 'Unnamed Zone',
        }))
    ];

    // Map dynamic buildings from API to dropdown options
    const dynamicBuildingOptions = [
        { id: 0, value: 'Filter by Building' },
        ...buildings.map((building) => ({
            id: building.id || building._id,
            value: building.building_name || building.name || 'Unnamed Building',
        }))
    ];

    // Map dynamic companies from API to dropdown options
    const dynamicCompanyOptions = [
        { id: 'all', value: 'Filter by Company' },
        ...(Array.isArray(companies) ? companies : []).map((company) => ({
            id: company.id || company._id,
            value: company.company_name || company.name || 'Unnamed Company',
        }))
    ];

    const floorOptions = [
        { id: 0, value: 'Filter by Floor' },
        { id: 1, value: 'Floor G' },
        { id: 2, value: 'Floor 1' },
        { id: 3, value: 'Floor 2' },
        { id: 4, value: 'Floor 3' },
        { id: 5, value: 'Floor 4' },
    ];



    // Map server statuses to dropdown options
    const roomStatusOptions = [
        { id: 'All', value: 'Filter by Status' },
        ...serverStatuses.map(status => ({
            id: status.id || status._id,
            value: status.name || status.status_name || 'Unnamed Status'
        }))
    ];

    const stateOptions = React.useMemo(() => {
        const filtered = countryStates.filter(
            (c) => c.nationality_name?.toLowerCase() === nationalitySelected?.toLowerCase()
        );
        return [
            { id: '', value: 'Filter by State' },
            ...filtered.map((c) => ({
                id: c.country_state_name,
                value: c.country_state_name
            }))
        ];
    }, [countryStates, nationalitySelected]);

    const getStatusDotColor = (status) => {
        switch (status) {
            case 'Available': return 'bg-emerald-500';
            case 'Occupied': return 'bg-amber-500';
            case 'To clean': return 'bg-sky-500';
            case 'Out of service': return 'bg-gray-400';
            case 'Repair': return 'bg-rose-500';
            default: return 'bg-gray-300';
        }
    };

    return (
        <div className="flex flex-col gap-4 w-full">
            {/* Top Row: Search and Dropdowns */}
            <div className="flex flex-col xl:flex-row gap-4 justify-start items-start xl:items-center w-full">
                {/* Search Bar has been moved to parent for independent stickiness */}

                {/* Dropdown Filters */}
                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 w-full xl:w-auto">
                    {!isZoneCoordinator && (
                        <>
                            <DropdownClassic
                                options={dynamicCampOptions}
                                selected={campSelected}
                                setSelected={(val) => {
                                    setCampSelected(val);
                                    if (val !== campSelected) {
                                        setZoneSelected(0);
                                        setBuildingSelected(0);
                                    }
                                }}
                            />

                            <DropdownClassic
                                options={dynamicZoneOptions}
                                selected={zoneSelected}
                                setSelected={(val) => {
                                    setZoneSelected(val);
                                    if (val !== zoneSelected) {
                                        setBuildingSelected(0);
                                    }
                                }}
                            />
                        </>
                    )}

                    <DropdownClassic
                        options={dynamicBuildingOptions}
                        selected={buildingSelected}
                        setSelected={setBuildingSelected}
                    />

                    {!hideCompanyFilter && (
                        <DropdownClassic
                            options={dynamicCompanyOptions}
                            selected={companySelected}
                            setSelected={setCompanySelected}
                        />
                    )}



                    {!hideStatusFilter && (
                        <DropdownClassic
                            options={roomStatusOptions}
                            selected={roomStatusFilter}
                            setSelected={setRoomStatusFilter}
                        />
                    )}

                    {!hideNationalityFilter && (
                        <>
                            <DropdownClassic
                                options={NATIONALITY_OPTIONS}
                                selected={nationalitySelected}
                                setSelected={(val) => {
                                    setNationalitySelected(val);
                                    setStateSelected('');
                                }}
                            />

                            {nationalitySelected && (
                                <DropdownClassic
                                    options={stateOptions}
                                    selected={stateSelected}
                                    setSelected={setStateSelected}
                                />
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Bottom Row: Status Tabs */}
            {!hideStatusTabs && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar border-t border-gray-100 dark:border-gray-800/60 transition-all">
                {statuses.map((status) => (
                    <button
                        key={status.id}
                        onClick={() => setSelectedStatus(status.id)}
                        className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all duration-200 min-w-max border-b-2 ${selectedStatus === status.id
                            ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                            : 'border-transparent text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100'
                            }`}
                    >
                        {status.id !== 'All' && (
                            <span className={`w-1.5 h-1.5 rounded-full ${getStatusDotColor(status.name)}`}></span>
                        )}
                        {status.name}
                    </button>
                ))}
            </div>
            )}
        </div>
    );
};

export default RoomsFilters;
