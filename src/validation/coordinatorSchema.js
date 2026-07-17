import * as Yup from 'yup';

const coordinatorValidationSchema = Yup.object().shape({
    full_name: Yup.string()
        .required('Full name is required'),
    email: Yup.string()
        .email('Please provide a valid email address')
        .required('Email is required'),
    phone: Yup.string()
        .matches(/^[0-9]{10}$/, 'Phone number must be exactly 10 digits')
        .required('Phone number is required'),
    password: Yup.string()
        .min(6, 'Password must be at least 6 characters')
        .when('isEdit', {
            is: false,
            then: (schema) => schema.required('Password is required'),
            otherwise: (schema) => schema.optional()
        })
});

export default coordinatorValidationSchema;
