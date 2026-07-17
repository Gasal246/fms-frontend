import * as yup from 'yup';

/**
 * Room validation schema
 * Maps to Building_Rooms Mongoose schema with slightly modified field names
 */
export const roomValidationSchema = yup.object().shape({
    campRef: yup.string().required('Camp is required'),
    zoneRef: yup.string().required('Zone is required'),
    buildingRef: yup.string().required('Building is required'),
    floorNo: yup.string().required('Floor is required'),
    roomNo: yup.string().required('Room number is required'),
    roomType: yup.string().default('Standard'),
    roomSpace: yup.number().typeError('Space must be a number').positive('Space must be a positive number'),
    totalBeds: yup.number().typeError('Capacity must be a number').min(1, 'Capacity must be at least 1').required('Capacity is required'),
    status: yup.number().oneOf([0, 1, 2]).default(1),
});

export default roomValidationSchema;
