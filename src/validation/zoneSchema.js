import * as yup from 'yup';

// Zone validation schema using different field names than the Mongoose schema
export const zoneValidationSchema = yup.object().shape({
  clientRef: yup.string().required('Client reference is required'), // client_id
  campRef: yup.string().required('Camp reference is required'), // camp_id
  name: yup.string().min(2).max(50).required('Zone name is required'), // zone_name
  wifiSSID: yup.string().max(64), // wm_ssid
  wifiPassword: yup.string().max(64), // wm_pass
  zoneStatus: yup.number().oneOf([0, 1, 2, 3]).default(1), // status
});

export default zoneValidationSchema;
