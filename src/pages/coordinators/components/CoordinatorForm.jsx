import React, { memo, useState } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { AlertCircle, MapPin, Layers } from 'lucide-react';
import coordinatorValidationSchema from '../../../validation/coordinatorSchema';
import AvatarUpload from '../../../components/upload/AvatarUpload';
import DropdownClassic from '../../../components/DropdownClassic';

const labelCls = "block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5";
const inputCls = "form-input w-full";

const CoordinatorForm = memo(({ form, onSubmit, onCancel, isEdit, error }) => {
    const [committed, setCommitted] = useState(false);

    const handleSubmit = (values, helpers) => {
        setCommitted(true);
        return onSubmit(values, helpers);
    };

    const initialValues = {
        full_name: form.full_name || '',
        email: form.email || '',
        phone: form.phone || '',
        password: form.password || '',
        profile_picture: form.profile_picture || '',
        status: form.status !== undefined ? form.status : 1,
        role_id: form.role_id || 'ROLE_COORDINATOR',
        camp_id: form.camp_id || '',
        isEdit: isEdit
    };

    const entityId = form?.id || form?._id;

    return (
        <Formik
            initialValues={initialValues}
            validationSchema={coordinatorValidationSchema}
            onSubmit={handleSubmit}
            enableReinitialize
        >
            {({ isSubmitting, setFieldValue, values, dirty }) => (
                <Form className="px-5 py-4">
                    {error && (
                        <div className="mb-4 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 flex items-start gap-2.5 text-red-600 dark:text-red-400 animate-in fade-in slide-in-from-top-1">
                            <AlertCircle size={16} className="shrink-0 mt-0.5" />
                            <span className="text-xs font-bold leading-tight uppercase tracking-tight">
                                {typeof error === 'string' ? error : 'Failed to perform operation'}
                            </span>
                        </div>
                    )}

                    {/* Site context badge */}
                    {!isEdit && form.camp_id && form.siteLabel && (
                        <div className="mb-2 flex items-center gap-2 px-3 py-2 rounded-lg bg-violet-50 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/20">
                            <MapPin size={14} className="text-violet-500 shrink-0" />
                            <span className="text-xs font-semibold text-violet-700 dark:text-violet-300 uppercase tracking-wide">Site:</span>
                            <span className="text-xs font-bold text-violet-800 dark:text-violet-200">{form.siteLabel}</span>
                        </div>
                    )}

                    {/* Zone context badge */}
                    {!isEdit && form.zone_id && form.zoneLabel && (
                        <div className="mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/20">
                            <Layers size={14} className="text-amber-500 shrink-0" />
                            <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 uppercase tracking-wide">Zone:</span>
                            <span className="text-xs font-bold text-amber-800 dark:text-amber-200">{form.zoneLabel}</span>
                        </div>
                    )}

                    <div className="space-y-4">

                        {/* ── Profile Photo ── */}
                        <div className="flex flex-col items-center py-2">
                            <label className={`${labelCls} mb-3 self-start`}>Profile Photo</label>
                            <AvatarUpload
                                key={entityId ?? 'coordinator-new'}
                                currentAvatar={values.profile_picture || null}
                                entityType="coordinator"
                                entityId={entityId}
                                entityName={values.full_name}
                                onSuccess={(url) => setFieldValue('profile_picture', url)}
                                committed={committed}
                                size={88}
                            />
                            {!entityId && (
                                <p className="mt-2 text-[10px] text-gray-400 dark:text-gray-500 text-center">
                                    Photo will be saved after the coordinator is created.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelCls}>Full Name *</label>
                            <Field
                                name="full_name"
                                type="text"
                                maxLength={50}
                                className={inputCls}
                                placeholder="Enter full name"
                            />
                            <ErrorMessage name="full_name" component="div" className="text-xs text-red-500 mt-1" />
                        </div>

                        <div>
                            <label className={labelCls}>Email Address *</label>
                            <Field
                                name="email"
                                type="email"
                                className={inputCls}
                                placeholder="email@example.com"
                            />
                            <ErrorMessage name="email" component="div" className="text-xs text-red-500 mt-1" />
                        </div>

                        <div>
                            <label className={labelCls}>Phone Number</label>
                            <Field
                                name="phone"
                                type="text"
                                className={inputCls}
                                placeholder="+971..."
                            />
                            <ErrorMessage name="phone" component="div" className="text-xs text-red-500 mt-1" />
                        </div>

                        {isEdit && (
                            <div>
                                <label className={labelCls}>Status *</label>
                                <DropdownClassic
                                    options={[
                                        { id: 1, value: 'Active' },
                                        { id: 0, value: 'Block' }
                                    ]}
                                    selected={values.status}
                                    setSelected={(val) => setFieldValue('status', Number(val))}
                                />
                                <ErrorMessage name="status" component="div" className="text-xs text-red-500 mt-1" />
                            </div>
                        )}

                        {!isEdit && (
                            <div>
                                <label className={labelCls}>Password *</label>
                                <Field
                                    name="password"
                                    type="password"
                                    className={inputCls}
                                    placeholder="Set a password"
                                />
                                <ErrorMessage name="password" component="div" className="text-xs text-red-500 mt-1" />
                            </div>
                        )}

                    </div>

                    <div className="flex items-center justify-end gap-2 mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="btn bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700/60 text-gray-600 dark:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={isSubmitting || (isEdit && !dirty)}
                            className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl transition-all duration-200 shadow-sm active:scale-95 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isSubmitting ? 'Processing...' : (isEdit ? 'Update Coordinator' : 'Create Coordinator')}
                        </button>
                    </div>
                </Form>
            )}
        </Formik>
    );
});

CoordinatorForm.displayName = 'CoordinatorForm';

export default CoordinatorForm;
