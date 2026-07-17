import React, { useMemo, useEffect, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import ModalBasic from '../../../components/ModalBasic';
import DropdownClassic from '../../../components/DropdownClassic';
import roomValidationSchema from '../../../validation/roomSchema';
import { useDispatch, useSelector } from 'react-redux';
import { getCamps } from '../../../features/camps/campAPI';
import { getZones } from '../../../features/zones/zoneAPI';
import { getBuildings } from '../../../features/buildings/buildingAPI';
import { fetchCompanies } from '../../../features/companies/companyAPI';
import { AlertCircle } from 'lucide-react';

function RoomCrating({ modalOpen, setModalOpen, onSubmit }) {
    const dispatch = useDispatch();
    const [campsLocal, setCampsLocal] = useState([]);
    const [zonesLocal, setZonesLocal] = useState([]);
    const [buildingsLocal, setBuildingsLocal] = useState([]);
    const [companiesLocal, setCompaniesLocal] = useState([]);

    useEffect(() => {
        if (modalOpen) {
            const fetchCampsData = async () => {
                try {
                    const { data } = await getCamps();
                    setCampsLocal(data.items || (Array.isArray(data) ? data : []));

                } catch (err) { console.error(err); }
            };
            const fetchCompaniesData = async () => {
                try {
                    const res = await fetchCompanies({ limit: 100 });
                    const companiesData = res?.items || res?.data?.data || res?.data || [];
                    setCompaniesLocal(Array.isArray(companiesData) ? companiesData : []);
                } catch (err) { console.error(err); }
            };
            fetchCampsData();
            fetchCompaniesData();
        }
    }, [modalOpen, dispatch]);


    const initialValues = {
        campRef: '',
        zoneRef: '',
        buildingRef: '',
        floorNo: '',
        roomNo: '',
        roomSpace: '',
        status: 1, //    Active/Deactive (0/1)
        totalBeds: 4,
        company_id: '',
    };

    const categoryOptions = [
        { id: 0, value: 'Select Type', ref: '' },
        { id: 1, value: 'Malayalam', ref: 'Malayalam' },
        { id: 2, value: 'Hindi', ref: 'Hindi' },
        { id: 3, value: 'English', ref: 'English' },
    ];

    const availabilityOptions = [
        { id: 1, value: 'Active' },
        { id: 0, value: 'Deactive' },
    ];

    const handleSubmit = async (values, { setSubmitting, setStatus, resetForm }) => {
        const payload = {
            room_number: values.roomNo,
            space: values.roomSpace,
            occupancy: values.totalBeds,
            status: values.status, // 1 or 0 (Active/Deactive)
            camp_id: values.campRef,
            zone_id: values.zoneRef,
            building_id: values.buildingRef,
            floor: values.floorNo,
            company_id: values.company_id || null,
        };
        try {
            setStatus(null);
            await onSubmit(payload);
            resetForm();
        } catch (error) {
            setStatus({ error: typeof error === 'string' ? error : error.message || "Failed to create room" });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <ModalBasic id="room-modal" modalOpen={modalOpen} setModalOpen={setModalOpen} title="Add New Room">
            <div className="px-5 py-4 md:px-8 md:py-6">
                <Formik
                    initialValues={initialValues}
                    validationSchema={roomValidationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ errors, touched, resetForm, isSubmitting, setFieldValue, values, status }) => {
                        const onCampChange = async (campId) => {
                            setFieldValue('campRef', campId);
                            setFieldValue('zoneRef', '');
                            setFieldValue('buildingRef', '');
                            setFieldValue('floorNo', '');
                            try {
                                const data = await getZones({ camp_id: campId });
                                setZonesLocal(data.items || (Array.isArray(data) ? data : []));
                                setBuildingsLocal([]);
                            } catch (err) { console.error(err); }
                        };

                        const onZoneChange = async (zoneId) => {
                            setFieldValue('zoneRef', zoneId);
                            setFieldValue('buildingRef', '');
                            setFieldValue('floorNo', '');
                            try {
                                const data = await getBuildings({ camp_id: values.campRef, zone_id: zoneId });
                                setBuildingsLocal(data || (Array.isArray(data) ? data : []));
                            } catch (err) { console.error(err); }
                        };

                        const campOptions = useMemo(() => [
                            { id: '', value: 'Select Camp' },
                            ...campsLocal.map((camp) => ({ id: camp.id || camp._id, value: camp.camp_name || camp.name }))
                        ], [campsLocal]);

                        const zoneOptions = useMemo(() => [
                            { id: '', value: 'Select Zone' },
                            ...zonesLocal.map((zone) => ({ id: zone.id || zone._id, value: zone.zone_name || zone.name }))
                        ], [zonesLocal]);

                        const buildingOptions = useMemo(() => [
                            { id: '', value: 'Select Building' },
                            ...buildingsLocal.map((build) => ({ id: build.id || build._id, value: build.building_name || build.name }))
                        ], [buildingsLocal]);

                        const floorOptions = useMemo(() => {
                            const selectedBuild = buildingsLocal.find(b => (b.id || b._id) === values.buildingRef);
                            const numFloors = typeof selectedBuild?.number_of_floors === 'number'
                                ? selectedBuild.number_of_floors
                                : (Array.isArray(selectedBuild?.floors) ? selectedBuild.floors.length - 1 : (typeof selectedBuild?.floors === 'number' ? selectedBuild.floors : 0));

                            const options = [{ id: '', value: 'Select Floor', ref: '' }];
                            for (let i = 0; i <= numFloors; i++) {
                                options.push({ id: i.toString(), value: `Floor ${i}`, ref: i.toString() });
                            }
                            return options;
                        }, [buildingsLocal, values.buildingRef]);

                        const companyOptions = useMemo(() => [
                            { id: '', value: 'No Company (Unassigned)' },
                            ...companiesLocal.map((comp) => ({ id: comp.id || comp._id, value: comp.company_name || comp.alias || comp.name }))
                        ], [companiesLocal]);

                        return (
                            <Form onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Camp *</label>
                                            <DropdownClassic
                                                options={campOptions}
                                                selected={values.campRef}
                                                setSelected={onCampChange}
                                            />
                                            <ErrorMessage name="campRef" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>

                                        <div className={!values.campRef ? 'opacity-50 pointer-events-none' : ''}>
                                            <label className="block text-sm font-medium mb-1">Zone *</label>
                                            <DropdownClassic
                                                options={zoneOptions}
                                                selected={values.zoneRef}
                                                setSelected={onZoneChange}
                                            />
                                            <ErrorMessage name="zoneRef" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>

                                        <div className={!values.zoneRef ? 'opacity-50 pointer-events-none' : ''}>
                                            <label className="block text-sm font-medium mb-1">Building *</label>
                                            <DropdownClassic
                                                options={buildingOptions}
                                                selected={values.buildingRef}
                                                setSelected={(id) => {
                                                    setFieldValue('buildingRef', id);
                                                    setFieldValue('floorNo', '');
                                                }}
                                            />
                                            <ErrorMessage name="buildingRef" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>

                                        <div className={!values.buildingRef ? 'opacity-50 pointer-events-none' : ''}>
                                            <label className="block text-sm font-medium mb-1">Floor *</label>
                                            <DropdownClassic
                                                options={floorOptions}
                                                selected={values.floorNo}
                                                setSelected={(id) => setFieldValue('floorNo', id)}
                                            />
                                            <ErrorMessage name="floorNo" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-1">Room Number *</label>
                                            <Field
                                                name="roomNo"
                                                type="text"
                                                placeholder="e.g. G101"
                                                className="form-input w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px]"
                                            />
                                            <ErrorMessage name="roomNo" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium mb-1">Space (sq ft)</label>
                                            <Field
                                                name="roomSpace"
                                                type="number"
                                                placeholder="e.g. 150"
                                                className="form-input w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px]"
                                            />
                                        </div>



                                        <div>
                                            <label className="block text-sm font-medium mb-1">Capacity</label>
                                            <Field
                                                name="totalBeds"
                                                type="number"
                                                className="form-input w-full bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 rounded-xl text-sm font-medium h-[42px]"
                                            />
                                            <ErrorMessage name="totalBeds" component="div" className="text-xs text-red-500 mt-1" />
                                        </div>


                                        <div>
                                            <label className="block text-sm font-medium mb-1">Availability</label>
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
                                            <label className="block text-sm font-medium mb-1">Company (Optional)</label>
                                            <DropdownClassic
                                                options={companyOptions}
                                                selected={values.company_id}
                                                setSelected={(id) => setFieldValue('company_id', id)}
                                            />
                                        </div>
                                    </div>
                                </div>
                                {status && status.error && (
                                    <div className="mb-4 p-3 flex justify-center text-red-700 rounded-lg text-sm font-medium">
                                        {status.error}
                                    </div>
                                )}

                                <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-3 mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <button
                                        type="button"
                                        className="w-full sm:w-auto text-sm font-medium text-slate-500 dark:text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors py-2"
                                        onClick={() => { setModalOpen(false); resetForm(); }}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-sm active:scale-95 text-sm font-bold"
                                    >
                                        {isSubmitting ? (
                                            <>
                                                <AlertCircle size={18} className="animate-spin" />
                                                Creating...
                                            </>
                                        ) : 'Create Room'}
                                    </button>
                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </div>
        </ModalBasic>
    );
}

export default RoomCrating;
