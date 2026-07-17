import { useEffect, useState } from 'react';
import { Field, useFormikContext } from 'formik';
import { fetchCustomFieldsDefinition } from '../features/customFields/customFieldAPI';
import { AlertCircle, Info, ChevronDown, Calendar, FileText } from 'lucide-react';

const inputClass = (hasError) =>
    `w-full px-3.5 py-2.5 rounded-xl text-sm border ${hasError
        ? 'border-rose-400 dark:border-rose-500/60 bg-rose-50/30 dark:bg-rose-500/5 focus:ring-rose-500/20 focus:border-rose-400'
        : 'border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700/50 focus:ring-violet-500/20 focus:border-violet-400'
    } text-gray-800 dark:text-gray-100 placeholder-gray-300 dark:placeholder-gray-500 focus:outline-none focus:ring-2 transition-all duration-200`;

// Helper to evaluate conditional visibility rules
export const shouldShowField = (field, values) => {
    const rule = field.show_when || field.showWhen;
    if (!rule || !rule.field_key) return true;

    const depValue = values[rule.field_key];
    const op = rule.operator;
    const val = rule.value;

    switch (op) {
        case 'equals':
            return String(depValue) === String(val);
        case 'not_equals':
            return String(depValue) !== String(val);
        case 'contains':
            if (Array.isArray(depValue)) {
                return depValue.some(v => String(v) === String(val));
            }
            return String(depValue).includes(String(val));
        case 'exists':
            return depValue !== undefined && depValue !== null && depValue !== '';
        default:
            return true;
    }
};

function FieldWrapper({ label, required, error, touched, children, hint }) {
    const hasError = touched && error;
    return (
        <div className="flex flex-col gap-1.5 w-full">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                {label}
                {required && <span className="text-rose-500 text-sm leading-none">*</span>}
                {hint && (
                    <div className="relative group cursor-help flex items-center justify-center">
                        <Info size={12} className="text-gray-400 dark:text-gray-500 hover:text-violet-500 transition-colors" />
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs p-2 rounded-lg bg-gray-900 dark:bg-gray-700 text-white text-[10px] sm:text-xs leading-tight shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none text-center">
                            {hint}
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-[1px] border-4 border-transparent border-t-gray-900 dark:border-t-gray-700"></div>
                        </div>
                    </div>
                )}
            </label>
            {children}
            {hasError && (
                <p className="flex items-center gap-1 text-xs text-rose-500 font-medium animate-fade-in">
                    <AlertCircle size={11} className="shrink-0" /> {error}
                </p>
            )}
        </div>
    );
}

export function DynamicFormRenderer({ moduleName, customFieldsPrefix = 'custom_fields' }) {
    const [fields, setFields] = useState([]);
    const [loading, setLoading] = useState(true);
    const { values, setFieldValue, errors, touched } = useFormikContext();

    useEffect(() => {
        let isMounted = true;
        fetchCustomFieldsDefinition(moduleName)
            .then(data => {
                if (isMounted && data?.fields) {
                    // Sort fields by order
                    const sorted = [...data.fields].sort((a, b) => (a.order || 0) - (b.order || 0));
                    setFields(sorted.filter(f => f.is_active !== false));
                }
            })
            .catch(err => console.error(`Failed to load custom fields for ${moduleName}:`, err))
            .finally(() => {
                if (isMounted) setLoading(false);
            });

        return () => { isMounted = false; };
    }, [moduleName]);

    if (loading) {
        return (
            <div className="col-span-2 flex items-center justify-center py-6">
                <div className="w-6 h-6 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (fields.length === 0) {
        return null; // No custom fields defined
    }

    // Group fields by section
    const sections = fields.reduce((acc, field) => {
        const secName = field.section || 'Additional Custom Fields';
        if (!acc[secName]) acc[secName] = [];
        acc[secName].push(field);
        return acc;
    }, {});

    const renderInput = (field) => {
        const fieldPath = `${customFieldsPrefix}.${field.key}`;
        const fieldValue = values[customFieldsPrefix]?.[field.key] ?? '';
        const fieldError = errors[customFieldsPrefix]?.[field.key];
        const fieldTouched = touched[customFieldsPrefix]?.[field.key];

        // Evaluate conditional visibility
        // Note: rule evaluates values within the custom fields prefix if referenced, or root values
        const normalizedValues = {
            ...values,
            ...values[customFieldsPrefix]
        };
        if (!shouldShowField(field, normalizedValues)) return null;

        const widthClass = field.width === 'half' ? 'col-span-1' : field.width === 'third' ? 'col-span-1 md:col-span-1' : 'col-span-1 md:col-span-2';

        switch (field.type) {
            case 'textarea':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <textarea
                                id={`field-${fieldPath}`}
                                value={fieldValue}
                                onChange={(e) => setFieldValue(fieldPath, e.target.value)}
                                placeholder={field.placeholder || ''}
                                rows={3}
                                className={`${inputClass(fieldTouched && fieldError)} resize-none`}
                            />
                        </FieldWrapper>
                    </div>
                );
            case 'select':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <div className="relative">
                                <select
                                    id={`field-${fieldPath}`}
                                    value={fieldValue}
                                    onChange={(e) => setFieldValue(fieldPath, e.target.value)}
                                    className={`${inputClass(fieldTouched && fieldError)} appearance-none pr-9 cursor-pointer`}
                                >
                                    <option value="">{field.placeholder || '— Select —'}</option>
                                    {(field.options || []).map(o => (
                                        <option key={o.value} value={o.value}>{o.label || o.value}</option>
                                    ))}
                                </select>
                                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </FieldWrapper>
                    </div>
                );
            case 'boolean':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <label className="inline-flex items-center gap-2 mt-2 cursor-pointer">
                                <input
                                    id={`field-${fieldPath}`}
                                    type="checkbox"
                                    checked={!!fieldValue}
                                    onChange={(e) => setFieldValue(fieldPath, e.target.checked)}
                                    className="rounded border-gray-300 dark:border-gray-600 text-violet-500 focus:ring-violet-500/20 w-4 h-4"
                                />
                                <span className="text-sm text-gray-600 dark:text-gray-300">Yes / Enabled</span>
                            </label>
                        </FieldWrapper>
                    </div>
                );
            case 'radio':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <div className="flex flex-wrap gap-4 mt-2">
                                {(field.options || []).map(o => (
                                    <label key={o.value} className="inline-flex items-center gap-2 cursor-pointer">
                                        <input
                                            id={`field-${fieldPath}-${o.value}`}
                                            type="radio"
                                            name={fieldPath}
                                            value={o.value}
                                            checked={fieldValue === o.value}
                                            onChange={() => setFieldValue(fieldPath, o.value)}
                                            className="text-violet-500 focus:ring-violet-500/20 w-4 h-4 border-gray-300 dark:border-gray-600"
                                        />
                                        <span className="text-sm text-gray-600 dark:text-gray-300">{o.label || o.value}</span>
                                    </label>
                                ))}
                            </div>
                        </FieldWrapper>
                    </div>
                );
            case 'checkbox':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <div className="flex flex-col gap-2 mt-2">
                                {(field.options || []).map(o => {
                                    const currentValues = Array.isArray(fieldValue) ? fieldValue : [];
                                    const checked = currentValues.includes(o.value);
                                    return (
                                        <label key={o.value} className="inline-flex items-center gap-2 cursor-pointer">
                                            <input
                                                id={`field-${fieldPath}-${o.value}`}
                                                type="checkbox"
                                                checked={checked}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setFieldValue(fieldPath, [...currentValues, o.value]);
                                                    } else {
                                                        setFieldValue(fieldPath, currentValues.filter(v => v !== o.value));
                                                    }
                                                }}
                                                className="rounded border-gray-300 dark:border-gray-600 text-violet-500 focus:ring-violet-500/20 w-4 h-4"
                                            />
                                            <span className="text-sm text-gray-600 dark:text-gray-300">{o.label || o.value}</span>
                                        </label>
                                    );
                                })}
                            </div>
                        </FieldWrapper>
                    </div>
                );
            case 'date':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <div className="relative">
                                <input
                                    id={`field-${fieldPath}`}
                                    type="date"
                                    value={fieldValue}
                                    onChange={(e) => setFieldValue(fieldPath, e.target.value)}
                                    className={`${inputClass(fieldTouched && fieldError)} cursor-pointer`}
                                />
                                <Calendar size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                            </div>
                        </FieldWrapper>
                    </div>
                );
            case 'file':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <div className="flex items-center gap-3">
                                <input
                                    id={`field-${fieldPath}`}
                                    type="file"
                                    className="hidden"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            // Store file URL or base64 or file object itself
                                            setFieldValue(fieldPath, file.name); // Simple file name binding for scaffolding
                                        }
                                    }}
                                />
                                <label
                                    htmlFor={`field-${fieldPath}`}
                                    className="px-4 py-2 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-500/10 hover:bg-violet-100 dark:hover:bg-violet-500/20 border border-dashed border-violet-300 dark:border-violet-500/40 rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
                                >
                                    <FileText size={13} />
                                    Choose File
                                </label>
                                <span className="text-xs text-gray-500 truncate max-w-xs">{fieldValue || 'No file selected'}</span>
                            </div>
                        </FieldWrapper>
                    </div>
                );
            case 'number':
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <input
                                id={`field-${fieldPath}`}
                                type="number"
                                value={fieldValue}
                                onChange={(e) => setFieldValue(fieldPath, e.target.value)}
                                placeholder={field.placeholder || '0'}
                                className={inputClass(fieldTouched && fieldError)}
                            />
                        </FieldWrapper>
                    </div>
                );
            default:
                // text, email, phone
                return (
                    <div key={field.key} className={widthClass}>
                        <FieldWrapper label={field.label} required={field.required} error={fieldError} touched={fieldTouched} hint={field.help_text}>
                            <input
                                id={`field-${fieldPath}`}
                                type={field.type === 'phone' ? 'tel' : field.type === 'email' ? 'email' : 'text'}
                                value={fieldValue}
                                onChange={(e) => setFieldValue(fieldPath, e.target.value)}
                                placeholder={field.placeholder || ''}
                                className={inputClass(fieldTouched && fieldError)}
                            />
                        </FieldWrapper>
                    </div>
                );
        }
    };

    return (
        <>
            {Object.entries(sections).map(([sectionName, sectionFields]) => {
                const visibleFields = sectionFields.filter(f => shouldShowField(f, { ...values, ...values[customFieldsPrefix] }));
                if (visibleFields.length === 0) return null;

                return (
                    <div key={sectionName} className="col-span-1 md:col-span-2 border-t border-gray-100 dark:border-gray-700/60 pt-4 mt-2">
                        <h3 className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-3">{sectionName}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {sectionFields.map(renderInput)}
                        </div>
                    </div>
                );
            })}
        </>
    );
}

// Validation merging utility
export const getCustomFieldsValidationSchema = (fields) => {
    const shape = {};
    fields.forEach(field => {
        if (field.is_active === false) return;

        let validator = null;
        switch (field.type) {
            case 'email':
                validator = Yup.string().email('Enter a valid email address');
                break;
            case 'number':
                validator = Yup.number().typeError('Must be a number');
                if (field.number_config?.min !== undefined) {
                    validator = validator.min(field.number_config.min, `Must be at least ${field.number_config.min}`);
                }
                if (field.number_config?.max !== undefined) {
                    validator = validator.max(field.number_config.max, `Must be at most ${field.number_config.max}`);
                }
                break;
            case 'date':
                validator = Yup.string();
                break;
            case 'checkbox':
            case 'multi_select':
                validator = Yup.array().of(Yup.string());
                break;
            case 'boolean':
                validator = Yup.boolean();
                break;
            default:
                validator = Yup.string();
                if (field.validation?.min_length) {
                    validator = validator.min(field.validation.min_length, `Must be at least ${field.validation.min_length} characters`);
                }
                if (field.validation?.max_length) {
                    validator = validator.max(field.validation.max_length, `Must not exceed ${field.validation.max_length} characters`);
                }
                if (field.validation?.regex) {
                    validator = validator.matches(new RegExp(field.validation.regex), 'Format is invalid');
                }
        }

        if (field.required) {
            validator = validator.required(`${field.label} is required`);
        } else {
            validator = validator.optional().nullable();
        }

        shape[field.key] = validator;
    });

    return shape;
};
