export const VALIDATION_RULES = {
    'Emirates ID': {
        pattern: /^784-\d{4}-\d{7}-\d{1}$/,
        placeholder: '784-YYYY-XXXXXXX-X',
        errorMessage: 'Emirates ID must match the format: 784-YYYY-XXXXXXX-X',
        sanitize: (val) => {
            // Strip out non-alphanumeric except dashes, and auto-insert dashes if user enters pure digits
            let digits = val.replace(/\D/g, '');
            if (digits.length > 15) digits = digits.substring(0, 15);
            
            // Reconstruct as 784-YYYY-XXXXXXX-X
            let parts = [];
            if (digits.length > 0) parts.push(digits.substring(0, Math.min(digits.length, 3)));
            if (digits.length > 3) parts.push(digits.substring(3, Math.min(digits.length, 7)));
            if (digits.length > 7) parts.push(digits.substring(7, Math.min(digits.length, 14)));
            if (digits.length > 14) parts.push(digits.substring(14, Math.min(digits.length, 15)));
            
            return parts.join('-');
        }
    },
    'Aadhaar': {
        pattern: /^\d{12}$/,
        placeholder: '12-digit Aadhaar number',
        errorMessage: 'Aadhaar must be exactly 12 digits.',
        sanitize: (val) => val.replace(/\D/g, '').substring(0, 12),
    },
    'Iqama': {
        pattern: /^[12]\d{9}$/,
        placeholder: '10-digit number (starts with 1 or 2)',
        errorMessage: 'Iqama must be 10 digits and start with 1 or 2.',
        sanitize: (val) => val.replace(/\D/g, '').substring(0, 10),
    },
    'QID': {
        pattern: /^\d{11}$/,
        placeholder: '11-digit QID number',
        errorMessage: 'QID must be exactly 11 digits.',
        sanitize: (val) => val.replace(/\D/g, '').substring(0, 11),
    },
    'Passport': {
        pattern: /^[a-zA-Z0-9]{6,15}$/,
        placeholder: '6-15 alphanumeric characters',
        errorMessage: 'Passport number must be between 6 and 15 alphanumeric characters.',
        sanitize: (val) => val.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().substring(0, 15),
    },
    'Driving License': {
        pattern: /^[a-zA-Z0-9- ]{5,20}$/,
        placeholder: 'Enter driving license number',
        errorMessage: 'Driving License must be between 5 and 20 alphanumeric characters.',
        sanitize: (val) => val.substring(0, 20),
    },
    'National ID': {
        pattern: /^[a-zA-Z0-9- ]{4,20}$/,
        placeholder: 'Enter national ID number',
        errorMessage: 'National ID must be between 4 and 20 characters.',
        sanitize: (val) => val.substring(0, 20),
    },
    'Resident Card': {
        pattern: /^[a-zA-Z0-9- ]{4,20}$/,
        placeholder: 'Enter resident card number',
        errorMessage: 'Resident Card must be between 4 and 20 characters.',
        sanitize: (val) => val.substring(0, 20),
    },
    'Default': {
        pattern: /^.{3,30}$/,
        placeholder: 'Enter document number',
        errorMessage: 'Document number must be between 3 and 30 characters.',
        sanitize: (val) => val.substring(0, 30),
    }
};

/**
 * Validate document number based on type
 * @param {string} type - Document type (e.g. 'Emirates ID')
 * @param {string} value - Document number string
 * @returns {{isValid: boolean, error: string}}
 */
export const validateDocumentNumber = (type, value) => {
    const cleanVal = (value || '').trim();
    if (!cleanVal) {
        return { isValid: false, error: 'Document number is required.' };
    }

    const rule = VALIDATION_RULES[type] || VALIDATION_RULES['Default'];
    const isValid = rule.pattern.test(cleanVal);
    
    return {
        isValid,
        error: isValid ? '' : rule.errorMessage
    };
};
