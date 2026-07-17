import * as Yup from 'yup';

const phoneRegex = /^\+?[0-9\s\-().]{7,20}$/;
const today = new Date();
today.setHours(0, 0, 0, 0);

const companySchema = Yup.object().shape({
    // ── Section 1: Company Information ───────────────────────────
    company_name: Yup.string()
        .required('Company name is required')
        .min(2, 'Must be at least 2 characters')
        .max(150, 'Must be 150 characters or fewer'),

    company_code: Yup.string()
        .required('Company code is required')
        .matches(/^[A-Z0-9_-]+$/, 'Only uppercase letters, digits, underscores and hyphens allowed'),

    company_type: Yup.string()
        .required('Company type is required'),

    // ── Section 2: Primary Contact ───────────────────────────────
    primary_contact_name: Yup.string()
        .required('Primary contact name is required'),

    primary_contact_designation: Yup.string().optional(),

    primary_contact_phone: Yup.string()
        .required('Primary contact phone is required')
        .matches(phoneRegex, 'Enter a valid phone number'),

    primary_contact_email: Yup.string()
        .required('Primary contact email is required')
        .email('Enter a valid email address'),

    // ── Section 3: Secondary Contact ─────────────────────────────
    secondary_contact_name: Yup.string().optional(),

    secondary_contact_phone: Yup.string()
        .optional()
        .test('valid-phone-if-provided', 'Enter a valid phone number', (value) => {
            if (!value || value.trim() === '') return true;
            return phoneRegex.test(value);
        }),

    // ── Section 4: Address ───────────────────────────────────────
    registered_address: Yup.string()
        .max(500, 'Address must be 500 characters or fewer')
        .required('Registered address is required'),

    city: Yup.string()
        .max(100, 'City must be 100 characters or fewer')
        .required('City is required'),

    country: Yup.string()
        .required('Country is required'),

    // ── Section 5: Legal & Registration ─────────────────────────
    cr_number: Yup.string().optional(),

    cr_expiry_date: Yup.string()
        .optional()
        .test('cr-expiry-required', 'CR Expiry Date is required when CR Number is provided', function (value) {
            const { cr_number } = this.parent;
            if (cr_number && cr_number.trim().length > 0) {
                return !!value && value.trim().length > 0;
            }
            return true;
        })
        .test('cr-expiry-not-past', 'CR Expiry Date must not be in the past', function (value) {
            if (!value || !value.trim()) return true;
            const date = new Date(value);
            date.setHours(0, 0, 0, 0);
            return date >= today;
        }),

    vat_number: Yup.string().optional(),

    // ── Section 6: Billing & Commercial ─────────────────────────
    billing_contact_name: Yup.string()
        .required('Billing contact name is required'),

    billing_email: Yup.string()
        .required('Billing email is required')
        .email('Enter a valid email address'),

    payment_terms: Yup.string()
        .required('Payment terms are required'),

    billing_model: Yup.string()
        .required('Billing model is required'),

    currency: Yup.string()
        .required('Currency is required'),

    credit_limit: Yup.mixed()
        .nullable()
        .optional()
        .test('credit-limit-non-negative', 'Credit limit must be zero or greater', (value) => {
            if (value === '' || value === null || value === undefined) return true;
            const num = Number(value);
            return !isNaN(num) && num >= 0;
        }),

    // ── Section 7: Operational ───────────────────────────────────
    declared_headcount: Yup.mixed()
        .required('Declared headcount is required')
        .test('headcount-positive-int', 'Must be a positive whole number', (value) => {
            if (value === '' || value === null || value === undefined) return false;
            const num = Number(value);
            return !isNaN(num) && Number.isInteger(num) && num >= 1;
        }),

    assigned_sites: Yup.array().of(Yup.string()).optional(),

    account_manager: Yup.string()
        .optional()
        .test('account-manager-suspended', 'Account Manager is required when status is Suspended', function (value) {
            const { status } = this.parent;
            if (status === 'Suspended') {
                return !!value && value.trim().length > 0;
            }
            return true;
        }),

    onboarded_date: Yup.string()
        .required('Onboarded date is required'),

    status: Yup.string()
        .required('Status is required'),

    // ── Section 8: Compliance ────────────────────────────────────
    compliance_required: Yup.boolean().optional(),

    last_review_date: Yup.string()
        .optional()
        .test('last-review-required', 'Last Review Date is required when Compliance is enabled', function (value) {
            const { compliance_required } = this.parent;
            if (compliance_required === true) {
                return !!value && value.trim().length > 0;
            }
            return true;
        }),
});

export default companySchema;
