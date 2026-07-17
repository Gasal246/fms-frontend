import React, { memo, useMemo, useEffect, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import DropdownClassic from '../../../components/DropdownClassic';
import roomValidationSchema from '../../../validation/roomSchema';
import { useDispatch, useSelector } from 'react-redux';
import { getCamps } from '../../../features/camps/campAPI';
import { getZones } from '../../../features/zones/zoneAPI';
import { getBuildings } from '../../../features/buildings/buildingAPI';
import { fetchStatuses } from '../../../features/statuses/statusThunk';
import { fetchCompanies } from '../../../features/companies/companyAPI';
import { fetchContracts } from '../../../features/contracts/contractAPI';
import { AlertCircle } from 'lucide-react';
import { usePermissions } from '../../../hooks/usePermissions';

const RoomEditForm = memo(({ form, onSubmit, onCancel }) => {
    const dispatch = useDispatch();
    const { statuses: serverStatuses } = useSelector((state) => state.statuses);
    const { roleSlug } = usePermissions();
    const isCoordinator = roleSlug === 'ROLE_COORDINATOR';
    // Local state for options to avoid polluting global Redux state and triggering parent re-fetches
    const [campsLocal, setCampsLocal] = useState([]);
    const [zonesLocal, setZonesLocal] = useState([]);
    const [buildingsLocal, setBuildingsLocal] = useState([]);
    const [companiesLocal, setCompaniesLocal] = useState([]);
    const [contractsLocal, setContractsLocal] = useState([]);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const cId = form.camp_id?._id || form.camp_id?.id || form.camp_id;
                const zId = form.zone_id?._id || form.zone_id?.id || form.zone_id;
                const bId = form.building_id?._id || form.building_id?.id || form.building_id;
                const compId = form.company_id?._id || form.company_id?.id || form.company_id;

                // Fetch Camps
                const campsRes = await getCamps();
                const campsData = campsRes?.items || (Array.isArray(campsRes?.data) ? campsRes.data : (campsRes?.data?.items || (Array.isArray(campsRes) ? campsRes : [])));
                setCampsLocal(campsData);

                // Fetch Zones if camp exists
                if (cId) {
                    const zonesRes = await getZones({ camp_id: cId });
                    const zonesData = zonesRes?.items || (Array.isArray(zonesRes?.data) ? zonesRes.data : (zonesRes?.data?.items || (Array.isArray(zonesRes) ? zonesRes : [])));
                    setZonesLocal(zonesData);
                }

                // Fetch Buildings if camp and zone exist
                if (cId && zId) {
                    const buildingsRes = await getBuildings({ camp_id: cId, zone_id: zId });
                    const buildingsData = buildingsRes?.items || (Array.isArray(buildingsRes?.data) ? buildingsRes.data : (buildingsRes?.data?.items || (Array.isArray(buildingsRes) ? buildingsRes : [])));
                    setBuildingsLocal(buildingsData);
                }

                // Fetch Companies
                const compRes = await fetchCompanies({ limit: 100 });
                const compData = compRes?.items || compRes?.data?.data || compRes?.data || [];
                setCompaniesLocal(Array.isArray(compData) ? compData : []);
                
                // Fetch Contracts if company exists
                if (compId) {
                    const contractRes = await fetchContracts({ company_id: compId });
                    const contractData = contractRes?.items || (Array.isArray(contractRes?.data) ? contractRes.data : (contractRes?.data?.items || (Array.isArray(contractRes) ? contractRes : [])));
                    setContractsLocal(contractData);
                }

                dispatch(fetchStatuses());
            } catch (error) {
                console.error("Error fetching form dependency data", error);
            }
        };
        fetchInitialData();
    }, [form.camp_id, form.zone_id, form.building_id, form.company_id, dispatch]);

    const labelCls = "block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1";

    const categoryOptions = [
        { id: 0, value: 'Select Type', ref: '' },
        { id: 1, value: 'Malayalam', ref: 'Malayalam' },
        { id: 2, value: 'Hindi', ref: 'Hindi' },
        { id: 3, value: 'English', ref: 'English' },
    ];

    const occupancyOptions = [
        { id: 0, value: 'Available' },
        { id: 1, value: 'Occupied' },
        { id: 2, value: 'To clean' },
        { id: 3, value: 'Out of service' }
    ];


    const availabilityOptions = [
        { id: 1, value: 'Active' },
        { id: 0, value: 'Deactive' },
    ];


    const initialValues = {
        id: form.id || form._id || '',
        campRef: form.camp_id?._id || form.camp_id?.id || form.camp_id || '',
        zoneRef: form.zone_id?._id || form.zone_id?.id || form.zone_id || '',
        buildingRef: form.building_id?._id || form.building_id?.id || form.building_id || '',
        floorNo: (form.floor !== undefined && form.floor !== null) ? form.floor.toString() : '',
        roomNo: form.room_number || '',
        roomType: form.room_type || form.type || 'Standard',
        roomSpace: form.space || '',
        room_status: form.room_status?._id || form.room_status?.id || form.room_status || '',
        status: form.status !== undefined ? form.status : 1,
        totalBeds: form.capacity || form.occupancy || 4,
        company_id: form.company_id?._id || form.company_id?.id || form.company_id || '',
        contract_id: form.contract_id?._id || form.contract_id?.id || form.contract_id || '',
    };

    const handleFormikSubmit = async (values, { setSubmitting, setStatus }) => {
        const payload = {
            id: values.id,
            room_number: values.roomNo,
            space: values.roomSpace,
            occupancy: values.totalBeds, // Sent as occupancy per backend requirement
            status: values.status, // 1 or 0 (Active/Deactive)
            camp_id: values.campRef,
            zone_id: values.zoneRef,
            building_id: values.buildingRef,
            floor: values.floorNo,
            company_id: values.company_id || null,
            contract_id: values.contract_id || null,
        };

        // Set room_status to selected ID or null if unselected
        const roomStatusId = (values.room_status && typeof values.room_status === 'object')
            ? (values.room_status._id || values.room_status.id)
            : values.room_status;

        payload.room_status = (roomStatusId && roomStatusId !== '' && roomStatusId !== 'select')
            ? roomStatusId
            : null;

        try {
            setStatus(null);
            await onSubmit(payload);
        } catch (error) {
            setStatus({ error: typeof error === 'string' ? error : error.message || "Failed to update room" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="px-5 py-4 md:px-8 md:py-6">
            <style>
                {`
                    .dropdown-full-width .relative { width: 100%; }
                    .dropdown-full-width button { 
                        width: 100%; 
                        justify-content: space-between; 
                        border-radius: 0.75rem; 
                        height: 42px !important;
                        padding-top: 0 !important;
                        padding-bottom: 0 !important;
                        font-weight: 500 !important;
                    }
                `}
            </style>

            <Formik
                initialValues={initialValues}
                validationSchema={roomValidationSchema}
                onSubmit={handleFormikSubmit}
                enableReinitialize
            >
                {({ errors, touched, isSubmitting, setFieldValue, values, status, dirty }) => {
                    // Internal handlers for cascading fetches
                    const onCampChange = async (campId) => {
                        setFieldValue('campRef', campId);
                        setFieldValue('zoneRef', '');
                        setFieldValue('buildingRef', '');
                        setFieldValue('floorNo', '');
                        try {
                            const res = await getZones({ camp_id: campId });
                            const zonesData = res?.items || (Array.isArray(res?.data) ? res.data : (res?.data?.items || (Array.isArray(res) ? res : [])));
                            setZonesLocal(zonesData);
                            setBuildingsLocal([]);
                        } catch (err) { console.error(err); }
                    };

                    const onZoneChange = async (zoneId) => {
                        setFieldValue('zoneRef', zoneId);
                        setFieldValue('buildingRef', '');
                        setFieldValue('floorNo', '');
                        try {
                            const res = await getBuildings({ camp_id: values.campRef, zone_id: zoneId });
                            const buildingsData = res?.items || (Array.isArray(res?.data) ? res.data : (res?.data?.items || (Array.isArray(res) ? res : [])));
                            setBuildingsLocal(buildingsData);
                        } catch (err) { console.error(err); }
                    };

                    const campOpts = useMemo(() => [
                        { id: '', value: 'Select Camp' },
                        ...campsLocal.map((camp) => ({ id: camp.id || camp._id, value: camp.camp_name || camp.name }))
                    ], [campsLocal]);

                    const zoneOpts = useMemo(() => [
                        { id: '', value: 'Select Zone' },
                        ...zonesLocal.map((zone) => ({ id: zone.id || zone._id, value: zone.zone_name || zone.name }))
                    ], [zonesLocal]);

                    const buildingOpts = useMemo(() => [
                        { id: '', value: 'Select Building' },
                        ...buildingsLocal.map((build) => ({ id: build.id || build._id, value: build.building_name || build.name, floors: build.floors }))
                    ], [buildingsLocal]);

                    const floorOpts = useMemo(() => {
                        const selectedBuild = buildingsLocal.find(b => (b.id || b._id) === values.buildingRef);
                        const numFloors = typeof selectedBuild?.number_of_floors === 'number'
                            ? selectedBuild.number_of_floors
                            : (Array.isArray(selectedBuild?.floors) ? selectedBuild.floors.length - 1 : (typeof selectedBuild?.floors === 'number' ? selectedBuild.floors : 0));

                        const options = [{ id: '', value: 'Select Floor', ref: '' }];
                        for (let i = 0; i <= numFloors; i++) {
                            options.push({ id: i.toString(), value: `Floor ${i}`, ref: i.toString() });
                        }
                        return options;
                    }, [buildingsLocal, values.buildingRef, values.roomNo]);

                    const companyOpts = useMemo(() => [
                        { id: '', value: 'No Company (Unassigned)' },
                        ...companiesLocal.map((comp) => ({ id: comp.id || comp._id, value: comp.company_name || comp.alias || comp.name }))
                    ], [companiesLocal]);

                    return (
                        <Form className="space-y-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelCls}>Camp *</label>
                                    <DropdownClassic
                                        options={campOpts}
                                        selected={values.campRef}
                                        setSelected={onCampChange}
                                        disabled={isCoordinator}
                                    />
                                    <ErrorMessage name="campRef" component="div" className="text-xs text-red-500 mt-1" />
                                </div>

                                <div className={!values.campRef ? 'opacity-50 pointer-events-none' : ''}>
                                    <label className={labelCls}>Zone *</label>
                                    <DropdownClassic
                                        options={zoneOpts}
                                        selected={values.zoneRef}
                                        setSelected={onZoneChange}
                                        disabled={isCoordinator}
                                    />
                                    <ErrorMessage name="zoneRef" component="div" className="text-xs text-red-500 mt-1" />
                                </div>

                                <div className={!values.zoneRef ? 'opacity-50 pointer-events-none' : ''}>
                                    <label className={labelCls}>Building *</label>
                                    <DropdownClassic
                                        options={buildingOpts}
                                        selected={values.buildingRef}
                                        setSelected={(id) => {
                                            setFieldValue('buildingRef', id);
                                            setFieldValue('floorNo', '');
                                        }}
                                        disabled={isCoordinator}
                                    />
                                    <ErrorMessage name="buildingRef" component="div" className="text-xs text-red-500 mt-1" />
                                </div>

                                <div className={!values.buildingRef ? 'opacity-50 pointer-events-none' : ''}>
                                    <label className={labelCls}>Floor *</label>
                                    <DropdownClassic
                                        options={floorOpts}
                                        selected={values.floorNo}
                                        setSelected={(id) => setFieldValue('floorNo', id)}
                                        disabled={isCoordinator}
                                    />
                                    <ErrorMessage name="floorNo" component="div" className="text-xs text-red-500 mt-1" />
                                </div>

                                <div className="sm:col-span-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className={labelCls}>Room Number *</label>
                                            <Field
                                                name="roomNo"
                                                type="text"
                                                disabled={isCoordinator}
                                                className={`form-input w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px] ${isCoordinator ? 'opacity-60 cursor-not-allowed pointer-events-none bg-gray-50' : ''}`}
                                            />
                                            <ErrorMessage name="roomNo" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>


                                        <div>
                                            <label className={labelCls}>Space (sq ft)</label>
                                            <Field
                                                name="roomSpace"
                                                type="number"
                                                disabled={isCoordinator}
                                                className={`form-input w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px] ${isCoordinator ? 'opacity-60 cursor-not-allowed pointer-events-none bg-gray-50' : ''}`}
                                            />
                                        </div>
                                        <div className="relative group">
                                            <label className={labelCls}>Room Current Status</label>
                                            <div className="relative">
                                                <DropdownClassic
                                                    disabled={values.status === 0}
                                                    options={[
                                                        { id: '', value: 'Select Status' },
                                                        ...(values.status === 0
                                                            ? serverStatuses.filter(s => ['Repair', 'Out of service'].includes(s.name))
                                                            : serverStatuses
                                                        ).map(s => ({
                                                            id: s.id || s._id,
                                                            value: s.name
                                                        }))
                                                    ]}
                                                    selected={values.room_status}
                                                    setSelected={(id) => setFieldValue('room_status', id)}
                                                />
                                                {/* Invisible overlay for capturing hover events on disabled input */}
                                                {values.status === 0 && (
                                                    <div tabIndex={0} className="absolute inset-0 z-10 cursor-not-allowed outline-none"></div>
                                                )}
                                            </div>
                                            <ErrorMessage name="room_status" component="div" className="text-xs text-red-500 mt-1" />

                                            {values.status === 0 && (
                                                <div className="absolute mb-1 top-full left-0 w-full pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200 flex items-center gap-1.5 text-amber-500 dark:text-amber-400 text-[11.5px] z-20 pt-0.5">
                                                    <AlertCircle size={13} className="shrink-0" strokeWidth={2.5} />
                                                    <span className="font-medium tracking-wide leading-tight">Disabled while room is deactivated</span>
                                                </div>
                                            )}
                                        </div>
                                        <div>
                                            <label className={labelCls}>Bed</label>
                                            <Field
                                                name="totalBeds"
                                                type="number"
                                                placeholder="Enter beds"
                                                validate={(value) => {
                                                    const currentTotal = form.occupancy || form.capacity || 0;
                                                    if (!value && value !== 0) return 'Bed count is required';
                                                    if (value < currentTotal) return `Current capacity is ${currentTotal}. Bed count can only be increased.`;
                                                    return undefined;
                                                }}
                                                className={`form-input w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px] ${errors.totalBeds && touched.totalBeds ? 'border-red-500' : ''}`}
                                            />
                                            <ErrorMessage name="totalBeds" component="div" className="text-xs text-red-500 mt-1" />
                                            <div className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
                                                <div className="w-1.5 h-1.5 rounded-full bg-blue-400"></div>
                                                <span>Current total beds: <span className="font-semibold text-slate-500">{form.occupancy || form.capacity || 0}</span> (Can only be increased)</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className={labelCls}>Availability</label>
                                            <DropdownClassic
                                                options={availabilityOptions}
                                                selected={values.status}
                                                setSelected={(id) => {
                                                    setFieldValue('status', id);
                                                }}
                                            />
                                            <ErrorMessage name="status" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>
                                        <div>
                                            <label className={labelCls}>Company (Optional)</label>
                                            <DropdownClassic
                                                disabled={true}
                                                options={companyOpts}
                                                selected={values.company_id}
                                                setSelected={async (id) => {
                                                    setFieldValue('company_id', id);
                                                    setFieldValue('contract_id', '');
                                                    if (id) {
                                                        try {
                                                            const res = await fetchContracts({ company_id: id });
                                                            const contractsData = res?.items || (Array.isArray(res?.data) ? res.data : (res?.data?.items || (Array.isArray(res) ? res : [])));
                                                            setContractsLocal(contractsData);
                                                        } catch (err) { console.error(err); }
                                                    } else {
                                                        setContractsLocal([]);
                                                    }
                                                }}
                                            />
                                        </div>
                                        
                                        {values.company_id && (
                                            <div className="animate-fade-in">
                                                <label className={labelCls}>Contract (Optional)</label>
                                                <DropdownClassic
                                                    disabled={true}
                                                    options={[
                                                        { id: '', value: 'No Contract (Unassigned)' },
                                                        ...contractsLocal.map(c => ({ id: c.id || c._id, value: c.contract_name || c.name || `Contract ${c.contract_number}` }))
                                                    ]}
                                                    selected={values.contract_id}
                                                    setSelected={(id) => setFieldValue('contract_id', id)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {status && status.error && (
                                <div className="mt-4 mb-2 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm font-medium">
                                    {status.error}
                                </div>
                            )}

                            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    type="button"
                                    onClick={onCancel}
                                    className="w-full sm:w-auto text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors py-2"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting || !dirty}
                                    className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-sm active:scale-95 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? 'Updating...' : 'Update Room'}
                                </button>
                            </div>
                        </Form>
                    );
                }}
            </Formik>
        </div>
    );
});

RoomEditForm.displayName = 'RoomEditForm';

export default RoomEditForm;
