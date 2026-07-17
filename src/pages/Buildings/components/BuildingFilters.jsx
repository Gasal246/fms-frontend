import React, { useEffect, memo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import DropdownClassic from '../../../components/DropdownClassic';
import { fetchCamps } from '../../../features/camps/campThunk';
import { fetchZones } from '../../../features/zones/zoneThunk';
import { usePermissions } from '../../../hooks/usePermissions';

const BuildingFilters = ({
    campSelected,
    setCampSelected,
    zoneSelected,
    setZoneSelected
}) => {
    const dispatch = useDispatch();
    const { isZoneCoordinator } = usePermissions();
    const { camps } = useSelector((state) => state.camps);
    const { zones } = useSelector((state) => state.zones);


    useEffect(() => {
        dispatch(fetchCamps());
    }, [dispatch]);

    const previousCampRef = useRef(campSelected);

    useEffect(() => {
        const campId = campSelected || undefined;
        dispatch(fetchZones({ camp_id: campId }));
        // Reset zone selection only when camp actually changes from a previous value
        if (previousCampRef.current !== campSelected) {
            setZoneSelected(0);
            previousCampRef.current = campSelected;
        }
    }, [dispatch, campSelected, setZoneSelected]);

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

    const availabilityOptions = [
        { id: 0, value: 'All Availability' },
        { id: 1, value: 'Fully Available' },
        { id: 2, value: 'Partially Occupied' },
        { id: 3, value: 'Fully Occupied' },
    ];

    const sortOptions = [
        { id: 0, value: 'Newest First' },
        { id: 1, value: 'Oldest First' },
        { id: 2, value: 'Capacity High-Low' },
    ];

    return (
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 w-full sm:w-auto">
            {!isZoneCoordinator && (
                <>
                    <DropdownClassic
                        options={dynamicCampOptions}
                        selected={campSelected}
                        setSelected={setCampSelected}
                    />

                    <DropdownClassic
                        options={dynamicZoneOptions}
                        selected={zoneSelected}
                        setSelected={setZoneSelected}
                    />
                </>
            )}
        </div>
    );
};

export default memo(BuildingFilters);
