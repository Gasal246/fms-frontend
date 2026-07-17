import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import ModalBasic from '../../../components/ModalBasic';
import zoneValidationSchema from '../../../validation/zoneSchema';

function ZoneCrating({ modalOpen, setModalOpen }) {

    const initialValues = {
        name: '',
        clientRef: '',
        campRef: '',
        wifiSSID: '',
        wifiPassword: '',
        zoneStatus: 1,
    };

    const handleSubmit = (values, { resetForm }) => {

        // Here you would typically dispatch an action or call an API to save the data
        setModalOpen(false);
        resetForm();
    };

    return (
        <ModalBasic id="zone-modal" modalOpen={modalOpen} setModalOpen={setModalOpen} title="Add New Zone">
            {/* Modal Content */}
            <div className="px-5 py-4">
                <Formik
                    initialValues={initialValues}
                    validationSchema={zoneValidationSchema}
                    onSubmit={handleSubmit}
                >
                    {({ errors, touched, resetForm }) => (
                        <Form>
                            <div className="space-y-4">

                                {/* Section Header */}


                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                                    {/* Zone Name */}
                                    <div className="col-span-1 md:col-span-2">
                                        <label className="block text-sm font-medium mb-1" htmlFor="name">Zone Name <span className="text-red-500">*</span></label>
                                        <Field
                                            id="name"
                                            name="name"
                                            className={`form-input w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.name && errors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            type="text"
                                            placeholder="e.g. Acme Corp Warehouse Zone"
                                        />
                                        <ErrorMessage name="name" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                    {/* Client Reference */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1" htmlFor="clientRef">Client <span className="text-red-500">*</span></label>
                                        <Field
                                            as="select"
                                            id="clientRef"
                                            name="clientRef"
                                            className={`form-select w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.clientRef && errors.clientRef ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                        >
                                            <option value="">Select Client</option>
                                            <option value="65f1client001">Client A</option>
                                            <option value="65f1client002">Client B</option>
                                            <option value="65f1client003">Client C</option>
                                        </Field>
                                        <ErrorMessage name="clientRef" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                    {/* Camp Reference */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1" htmlFor="campRef">Camp <span className="text-red-500">*</span></label>
                                        <Field
                                            as="select"
                                            id="campRef"
                                            name="campRef"
                                            className={`form-select w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.campRef && errors.campRef ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                        >
                                            <option value="">Select Camp</option>
                                            <option value="65fcamp001">Camp Alpha</option>
                                            <option value="65fcamp002">Camp Beta</option>
                                            <option value="65fcamp003">Camp Gamma</option>
                                        </Field>
                                        <ErrorMessage name="campRef" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                    {/* WiFi SSID */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1" htmlFor="wifiSSID">WiFi SSID</label>
                                        <Field
                                            id="wifiSSID"
                                            name="wifiSSID"
                                            className={`form-input w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.wifiSSID && errors.wifiSSID ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            type="text"
                                            placeholder="e.g. Zone-Guest-WiFi"
                                        />
                                        <ErrorMessage name="wifiSSID" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                    {/* WiFi Password */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1" htmlFor="wifiPassword">WiFi Password</label>
                                        <Field
                                            id="wifiPassword"
                                            name="wifiPassword"
                                            className={`form-input w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.wifiPassword && errors.wifiPassword ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                            type="text"
                                            placeholder="e.g. secretKey123"
                                        />
                                        <ErrorMessage name="wifiPassword" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1" htmlFor="zoneStatus">Status</label>
                                        <Field
                                            as="select"
                                            id="zoneStatus"
                                            name="zoneStatus"
                                            className={`form-select w-full px-3 py-2 bg-white dark:bg-slate-800 border ${touched.zoneStatus && errors.zoneStatus ? 'border-red-500' : 'border-gray-300 dark:border-gray-700'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                                        >
                                            <option value={1}>Active</option>
                                            <option value={2}>Pending</option>
                                            <option value={3}>Blocked</option>
                                            <option value={0}>Deleted</option>
                                        </Field>
                                        <ErrorMessage name="zoneStatus" component="div" className="text-xs text-red-500 mt-1" />
                                    </div>

                                </div>

                            </div>

                            {/* Footer */}
                            <div className="flex items-center justify-between mt-8 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <button
                                    type="button"
                                    className="btn-sm border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 text-gray-600 dark:text-gray-300"
                                    onClick={() => { setModalOpen(false); resetForm(); }}
                                >
                                    Cancel
                                </button>
                                <div className="flex space-x-2">
                                    <button
                                        type="submit"
                                        className="btn-sm bg-indigo-500 hover:bg-indigo-600 text-white"
                                    >
                                        Create Zone
                                    </button>
                                </div>
                            </div>

                        </Form>
                    )}
                </Formik>
            </div>
        </ModalBasic>
    );
}

export default ZoneCrating;
