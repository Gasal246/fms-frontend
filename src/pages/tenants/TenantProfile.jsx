import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  User, Mail, Phone, Calendar, ShieldCheck, MapPin, Building2, DoorOpen,
  BedDouble, AlertTriangle, FileText, CheckCircle2, Plus, Edit3, Trash2,
  ArrowLeft, ArrowUpRight, UploadCloud, Info, Trash, Check, Ban, Download, FileDigit, Loader2, Clock
} from 'lucide-react';

import { getTenantById, editTenant } from '../../features/tenants/tenantThunk';
import DocumentUploader, { getFileName, getStatusBadgeCls } from '../../components/upload/DocumentUploader';
import SingleDatePicker from '../../components/SingleDatePicker';
import DropdownClassic from '../../components/DropdownClassic';
import { useToast } from '../../context/ToastContext';
import { usePermissions } from '../../hooks/usePermissions';
import { validateDocumentNumber, VALIDATION_RULES } from './utils/validationRules';
import ModalBasic from '../../components/ModalBasic';
import { fetchCompanies } from '../../features/companies/companyAPI';
import { fetchContracts } from '../../features/contracts/contractAPI';

const labelCls = "block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5";
const inputCls = "form-input w-full";

const genderOptions = [
  { id: 'Male', value: 'Male' },
  { id: 'Female', value: 'Female' },
  { id: 'Other', value: 'Other' },
];

const nationalityOptions = [
  { id: 'Emirati', value: 'Emirati' },
  { id: 'Indian', value: 'Indian' },
  { id: 'Pakistani', value: 'Pakistani' },
  { id: 'Egyptian', value: 'Egyptian' },
  { id: 'Filipino', value: 'Filipino' },
  { id: 'Nepalese', value: 'Nepalese' },
  { id: 'Sri Lankan', value: 'Sri Lankan' },
  { id: 'Bangladeshi', value: 'Bangladeshi' },
  { id: 'Other', value: 'Other' },
];

const idTypeOptions = [
  { id: 'Emirates ID', value: 'Emirates ID' },
  { id: 'Iqama', value: 'Iqama' },
  { id: 'QID', value: 'QID' },
  { id: 'Aadhaar', value: 'Aadhaar' },
  { id: 'National ID', value: 'National ID' },
  { id: 'Resident Card', value: 'Resident Card' },
  { id: 'Driving License', value: 'Driving License' },
  { id: 'Other', value: 'Other' }
];

const visaTypeOptions = [
  { id: 'Employment Visa', value: 'Employment Visa' },
  { id: 'Residence Visa', value: 'Residence Visa' },
  { id: 'Tourist Visa', value: 'Tourist Visa' },
  { id: 'Mission Visa', value: 'Mission Visa' },
  { id: 'Golden Visa', value: 'Golden Visa' },
  { id: 'Other', value: 'Other' }
];

const calculateAge = (dobString) => {
  if (!dobString) return 0;
  const today = new Date();
  const birthDate = new Date(dobString);
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

export default function TenantProfile() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const toast = useToast();

  const { currentTenant, currentTenantStatus, currentTenantError } = useSelector(state => state.tenants);
  const { hasPermission, roleSlug } = usePermissions();
  const isAdmin = roleSlug === 'ROLE_CLIENT_ADMIN';
  const canVerify = isAdmin || hasPermission('DOCUMENT_VERIFY');
  const canEdit = isAdmin || hasPermission('DOCUMENT_EDIT');
  const canDelete = isAdmin || hasPermission('DOCUMENT_DELETE');
  const canDownload = isAdmin || hasPermission('DOCUMENT_DOWNLOAD');

  const [activeTab, setActiveTab] = useState('overview');

  // Form states
  const [personalForm, setPersonalForm] = useState({});
  const [passportForm, setPassportForm] = useState({});
  const [isOtherNationality, setIsOtherNationality] = useState(false);
  const [otherNationalityVal, setOtherNationalityVal] = useState('');
  const [companiesList, setCompaniesList] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [contractsList, setContractsList] = useState([]);

  // Modal states for IDs & Visas
  const [idModalOpen, setIdModalOpen] = useState(false);
  const [visaModalOpen, setVisaModalOpen] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);

  // New record forms
  const [newIdForm, setNewIdForm] = useState({
    document_type: 'Emirates ID',
    document_number: '',
    issue_date: '',
    expiry_date: '',
    front_file: '',
    back_file: '',
    verification_status: 'Pending'
  });

  const [newVisaForm, setNewVisaForm] = useState({
    visa_type: 'Employment Visa',
    visa_number: '',
    issue_date: '',
    expiry_date: '',
    supporting_document: '',
    verification_status: 'Pending'
  });

  const [newDocForm, setNewDocForm] = useState({
    file_name: '',
    file_url: '',
    expiry_date: '',
    verification_status: 'Pending'
  });

  // Validation errors
  const [personalErrors, setPersonalErrors] = useState({});
  const [passportErrors, setPassportErrors] = useState({});
  const [idErrors, setIdErrors] = useState({});
  const [visaErrors, setVisaErrors] = useState({});
  const [docErrors, setDocErrors] = useState({});

  // ─── 1. Initialise and fetch tenant details ───
  useEffect(() => {
    if (id) {
      dispatch(getTenantById(id));
    }
  }, [dispatch, id]);

  // Fetch companies list on mount
  useEffect(() => {
    const loadCompanies = async () => {
      try {
        const res = await fetchCompanies({ limit: 100 });
        const list = res?.items || res?.data?.data || res?.data || [];
        setCompaniesList(Array.isArray(list) ? list : []);
      } catch (err) {
        console.error("Failed to fetch companies:", err);
      }
    };
    loadCompanies();
  }, []);

  // Fetch contracts dynamically when selected company changes
  useEffect(() => {
    const companyId = personalForm.company_id;
    if (companyId) {
      fetchContracts({ company_id: companyId, limit: 100 })
        .then(res => {
          const list = res?.items || res?.data?.data || res?.data || res || [];
          setContractsList(Array.isArray(list) ? list : []);
        })
        .catch(err => console.error("Failed to fetch contracts:", err));
    } else {
      setContractsList([]);
      setPersonalForm(prev => {
        if (prev.contract_id) {
          return { ...prev, contract_id: '' };
        }
        return prev;
      });
    }
  }, [personalForm.company_id]);

  // ─── 2. Sync profile details to tab forms ───
  useEffect(() => {
    if (currentTenant) {
      setPersonalForm({
        first_name: currentTenant.first_name || '',
        last_name: currentTenant.last_name || '',
        email: currentTenant.email || '',
        phone: currentTenant.phone || '',
        gender: currentTenant.gender || '',
        dob: currentTenant.dob ? currentTenant.dob.split('T')[0] : '',
        nationality: currentTenant.nationality || '',
        emergency_contact_name: currentTenant.emergency_contact_name || '',
        emergency_contact_phone: currentTenant.emergency_contact_phone || '',
        company_id: currentTenant.company_id || '',
        contract_id: currentTenant.contract_id || '',
        employee_id: currentTenant.employee_id || '',
      });

      setPassportForm({
        passport_no: currentTenant.passport_no || '',
        passport_country: currentTenant.passport_country || '',
        passport_issue_date: currentTenant.passport_issue_date ? currentTenant.passport_issue_date.split('T')[0] : '',
        passport_expiry_date: currentTenant.passport_expiry_date ? currentTenant.passport_expiry_date.split('T')[0] : '',
        passport_image: currentTenant.passport_image || '',
        passport_verification_status: currentTenant.passport_verification_status || 'Pending'
      });

      const presetValues = nationalityOptions.map(o => o.value);
      if (currentTenant.nationality && !presetValues.includes(currentTenant.nationality)) {
        setIsOtherNationality(true);
        setOtherNationalityVal(currentTenant.nationality);
      } else {
        setIsOtherNationality(false);
      }
    }
  }, [currentTenant]);

  const isPersonalDirty = useMemo(() => {
    if (!currentTenant) return false;
    const initial = {
      first_name: currentTenant.first_name || '',
      last_name: currentTenant.last_name || '',
      email: currentTenant.email || '',
      phone: currentTenant.phone || '',
      gender: currentTenant.gender || '',
      dob: currentTenant.dob ? currentTenant.dob.split('T')[0] : '',
      nationality: currentTenant.nationality || '',
      emergency_contact_name: currentTenant.emergency_contact_name || '',
      emergency_contact_phone: currentTenant.emergency_contact_phone || '',
      company_id: currentTenant.company_id || '',
      contract_id: currentTenant.contract_id || '',
      employee_id: currentTenant.employee_id || '',
    };
    return JSON.stringify(personalForm) !== JSON.stringify(initial);
  }, [personalForm, currentTenant]);

  const isPassportDirty = useMemo(() => {
    if (!currentTenant) return false;
    const initial = {
      passport_no: currentTenant.passport_no || '',
      passport_country: currentTenant.passport_country || '',
      passport_issue_date: currentTenant.passport_issue_date ? currentTenant.passport_issue_date.split('T')[0] : '',
      passport_expiry_date: currentTenant.passport_expiry_date ? currentTenant.passport_expiry_date.split('T')[0] : '',
      passport_image: currentTenant.passport_image || '',
      passport_verification_status: currentTenant.passport_verification_status || 'Pending'
    };
    return JSON.stringify(passportForm) !== JSON.stringify(initial);
  }, [passportForm, currentTenant]);

  const companyOptions = useMemo(() => [
    { id: '', value: 'No Company (Unassigned)' },
    ...companiesList.map(comp => ({ id: comp.id || comp._id, value: comp.company_name || comp.alias || comp.name }))
  ], [companiesList]);

  const contractOptions = useMemo(() => [
    { id: '', value: 'No Contract (Unassigned)' },
    ...contractsList.map(c => ({ id: c.id || c._id, value: `${c.contractName || c.contract_name} (${c.contractNumber || c.contract_number})` }))
  ], [contractsList]);

  // ─── 3. Compliance & Progress Calculation ───
  const complianceStats = useMemo(() => {
    if (!currentTenant) return { percent: 0, missing: [], expiringSoon: 0, expired: 0 };

    return {
      percent: currentTenant.compliance_score ?? 0,
      missing: currentTenant.missing_docs || [],
      expiringSoon: currentTenant.expiring_docs_count ?? 0,
      expired: currentTenant.expired_docs_count ?? 0
    };
  }, [currentTenant]);

  // ─── 4. Save Handlers ───
  const savePersonalDetails = async () => {
    setPersonalErrors({});
    const errs = {};
    if (!personalForm.first_name) errs.first_name = 'First name is required.';
    if (!personalForm.last_name) errs.last_name = 'Last name is required.';
    if (!personalForm.email) errs.email = 'Email is required.';
    if (!personalForm.phone) errs.phone = 'Phone number is required.';
    if (!personalForm.dob) {
      errs.dob = 'Date of birth is required.';
    } else if (calculateAge(personalForm.dob) < 18) {
      errs.dob = 'Tenant must be at least 18 years of age.';
    }
    if (!personalForm.nationality) errs.nationality = 'Nationality is required.';
    if (!personalForm.emergency_contact_name) errs.emergency_contact_name = 'Emergency contact name is required.';
    if (!personalForm.emergency_contact_phone) errs.emergency_contact_phone = 'Emergency contact phone is required.';

    if (Object.keys(errs).length > 0) {
      setPersonalErrors(errs);
      toast.error('Please fix validation errors');
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(editTenant({
        id,
        data: {
          ...personalForm,
          type: personalForm.company_id ? 'client' : 'individual',
          company_id: personalForm.company_id || null,
          contract_id: personalForm.contract_id || null,
        }
      })).unwrap();
      toast.success('Personal details saved successfully');
    } catch (err) {
      toast.error(err || 'Failed to update personal details');
    } finally {
      setIsSaving(false);
    }
  };

  const savePassportDetails = async () => {
    setPassportErrors({});
    const errs = {};
    if (!passportForm.passport_no) {
      errs.passport_no = 'Passport number is required.';
    } else {
      const res = validateDocumentNumber('Passport', passportForm.passport_no);
      if (!res.isValid) {
        errs.passport_no = res.error;
      }
    }
    if (!passportForm.passport_country) errs.passport_country = 'Passport country is required.';
    if (!passportForm.passport_issue_date) errs.passport_issue_date = 'Issue date is required.';
    if (!passportForm.passport_expiry_date) errs.passport_expiry_date = 'Expiry date is required.';
    if (!passportForm.passport_image) errs.passport_image = 'Passport document upload is required.';

    if (Object.keys(errs).length > 0) {
      setPassportErrors(errs);
      toast.error('Please fix passport errors');
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(editTenant({
        id,
        data: passportForm
      })).unwrap();
      toast.success('Passport details saved successfully');
    } catch (err) {
      toast.error(err || 'Failed to update passport');
    } finally {
      setIsSaving(false);
    }
  };

  // Add IDs and Visas
  const handleAddGovtId = async () => {
    setIdErrors({});
    const errs = {};
    if (!newIdForm.document_number) errs.document_number = 'Document number is required.';
    if (!newIdForm.issue_date) errs.issue_date = 'Issue date is required.';
    if (!newIdForm.expiry_date) errs.expiry_date = 'Expiry date is required.';
    if (!newIdForm.front_file) errs.front_file = 'Front page is required.';
    if (!newIdForm.back_file) errs.back_file = 'Back page is required.';

    // Rule validation
    if (newIdForm.document_number) {
      const typeVal = newIdForm.document_type;
      const { isValid, error } = validateDocumentNumber(typeVal, newIdForm.document_number);
      if (!isValid) {
        errs.document_number = error;
      }
    }

    if (Object.keys(errs).length > 0) {
      setIdErrors(errs);
      return;
    }

    try {
      const updated = [...(currentTenant.government_ids || []), newIdForm];
      await dispatch(editTenant({
        id,
        data: { government_ids: updated }
      })).unwrap();
      toast.success('Government ID added successfully');
      setIdModalOpen(false);
      setNewIdForm({
        document_type: 'Emirates ID',
        document_number: '',
        issue_date: '',
        expiry_date: '',
        front_file: '',
        back_file: '',
        verification_status: 'Pending'
      });
    } catch (err) {
      toast.error(err || 'Failed to add ID');
    }
  };

  const handleAddVisa = async () => {
    setVisaErrors({});
    const errs = {};
    if (!newVisaForm.visa_number) errs.visa_number = 'Visa number is required.';
    if (!newVisaForm.issue_date) errs.issue_date = 'Issue date is required.';
    if (!newVisaForm.expiry_date) errs.expiry_date = 'Expiry date is required.';
    if (!newVisaForm.supporting_document) errs.supporting_document = 'Visa document upload is required.';

    if (Object.keys(errs).length > 0) {
      setVisaErrors(errs);
      return;
    }

    try {
      const updated = [...(currentTenant.visa_residency || []), newVisaForm];
      await dispatch(editTenant({
        id,
        data: { visa_residency: updated }
      })).unwrap();
      toast.success('Visa details added successfully');
      setVisaModalOpen(false);
      setNewVisaForm({
        visa_type: 'Employment Visa',
        visa_number: '',
        issue_date: '',
        expiry_date: '',
        supporting_document: '',
        verification_status: 'Pending'
      });
    } catch (err) {
      toast.error(err || 'Failed to add Visa');
    }
  };

  const handleAddDoc = async () => {
    setDocErrors({});
    const errs = {};
    if (!newDocForm.file_name) errs.file_name = 'Document label / name is required.';
    if (!newDocForm.file_url) errs.file_url = 'Supporting document upload is required.';

    if (Object.keys(errs).length > 0) {
      setDocErrors(errs);
      return;
    }

    try {
      const updated = [...(currentTenant.documents || []), newDocForm];
      await dispatch(editTenant({
        id,
        data: { documents: updated }
      })).unwrap();
      toast.success('Document uploaded successfully');
      setDocModalOpen(false);
      setNewDocForm({
        file_name: '',
        file_url: '',
        expiry_date: '',
        verification_status: 'Pending'
      });
    } catch (err) {
      toast.error(err || 'Failed to upload document');
    }
  };

  // Status overrides for Admins
  const handlePassportStatus = async (vStatus, reason = '') => {
    try {
      await dispatch(editTenant({
        id,
        data: {
          passport_verification_status: vStatus,
          ...(reason && { passport_rejection_reason: reason })
        }
      })).unwrap();
      toast.success(`Passport status verified to: ${vStatus}`);
    } catch (err) {
      toast.error('Failed to change passport status');
    }
  };

  const handleIdStatus = async (recordId, vStatus, reason = '') => {
    try {
      const updated = currentTenant.government_ids.map(item => {
        if (item._id === recordId || item.id === recordId) {
          return { ...item, verification_status: vStatus, rejection_reason: reason };
        }
        return item;
      });
      await dispatch(editTenant({
        id,
        data: { government_ids: updated }
      })).unwrap();
      toast.success(`ID record updated to ${vStatus}`);
    } catch (err) {
      toast.error('Failed to change ID status');
    }
  };

  const handleVisaStatus = async (recordId, vStatus, reason = '') => {
    try {
      const updated = currentTenant.visa_residency.map(item => {
        if (item._id === recordId || item.id === recordId) {
          return { ...item, verification_status: vStatus, rejection_reason: reason };
        }
        return item;
      });
      await dispatch(editTenant({
        id,
        data: { visa_residency: updated }
      })).unwrap();
      toast.success(`Visa record updated to ${vStatus}`);
    } catch (err) {
      toast.error('Failed to change Visa status');
    }
  };

  const handleDocStatus = async (recordId, vStatus, reason = '') => {
    try {
      const updated = currentTenant.documents.map(item => {
        if (item._id === recordId || item.id === recordId) {
          return { ...item, verification_status: vStatus, rejection_reason: reason };
        }
        return item;
      });
      await dispatch(editTenant({
        id,
        data: { documents: updated }
      })).unwrap();
      toast.success(`Document updated to ${vStatus}`);
    } catch (err) {
      toast.error('Failed to change document status');
    }
  };

  // Delete helpers
  const deleteGovtId = async (recordId) => {
    if (!window.confirm('Are you sure you want to remove this ID?')) return;
    try {
      const updated = currentTenant.government_ids.filter(item => item._id !== recordId && item.id !== recordId);
      await dispatch(editTenant({
        id,
        data: { government_ids: updated }
      })).unwrap();
      toast.success('ID record deleted');
    } catch (err) {
      toast.error('Failed to remove ID');
    }
  };

  const deleteVisa = async (recordId) => {
    if (!window.confirm('Are you sure you want to remove this visa?')) return;
    try {
      const updated = currentTenant.visa_residency.filter(item => item._id !== recordId && item.id !== recordId);
      await dispatch(editTenant({
        id,
        data: { visa_residency: updated }
      })).unwrap();
      toast.success('Visa record deleted');
    } catch (err) {
      toast.error('Failed to remove visa');
    }
  };

  const deleteDoc = async (recordId) => {
    if (!window.confirm('Are you sure you want to remove this document?')) return;
    try {
      const updated = currentTenant.documents.filter(item => item._id !== recordId && item.id !== recordId);
      await dispatch(editTenant({
        id,
        data: { documents: updated }
      })).unwrap();
      toast.success('Document deleted');
    } catch (err) {
      toast.error('Failed to remove document');
    }
  };

  const formatDocStatus = (s) => {
    switch (Number(s)) {
      case 1: return 'Active';
      case 2: return 'Pending Verification';
      case 3: return 'Blocked';
      case 4: return 'Deactivated';
      case 5: return 'Draft / Incomplete Profile';
      default: return 'Draft';
    }
  };

  if (currentTenantStatus === 'loading') {
    return (
      <div className="w-full flex items-center justify-center h-screen dark:bg-gray-900">
        <div className="flex flex-col items-center gap-3">
          <Loader2 size={32} className="text-violet-500 animate-spin" />
          <p className="text-sm text-gray-500">Retrieving Tenant profile details...</p>
        </div>
      </div>
    );
  }

  if (currentTenantStatus === 'failed') {
    return (
      <div className="w-full flex items-center justify-center h-screen dark:bg-gray-900">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm px-6">
          <AlertTriangle size={48} className="text-red-500" />
          <h2 className="text-lg font-bold text-gray-800 dark:text-white">Profile Loading Failed</h2>
          <p className="text-sm text-gray-500">{currentTenantError || 'Ensure you have permissions or the database is reachable.'}</p>
          <Link to="/client/tenants" className="btn bg-violet-600 hover:bg-violet-700 text-white flex items-center gap-2">
            <ArrowLeft size={16} /> Back to Tenants
          </Link>
        </div>
      </div>
    );
  }

  if (!currentTenant) return null;

  return (
    <div className="min-h-screen dark:bg-gray-900 text-black dark:text-white font-sans transition-colors duration-200">
      <div className="max-w-[1600px] mx-auto p-6 lg:p-10 space-y-6">
        
        {/* Header Title */}
        <div className="flex items-center justify-between border-b border-gray-200/60 dark:border-gray-800/40 pb-5">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate(-1)}
              className="p-2 border border-gray-200 dark:border-gray-700/60 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl text-gray-500 dark:text-gray-400 transition-colors"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white">Tenant profile</h1>
              <p className="text-xs text-gray-400 font-medium">Compliance, identity, and document verification center</p>
            </div>
          </div>
          <div>
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
              currentTenant.status === 1 ? 'bg-green-100 text-green-700 dark:bg-green-500/10' :
              currentTenant.status === 5 ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/10' :
              'bg-amber-100 text-amber-700 dark:bg-amber-500/10'
            }`}>
              {formatDocStatus(currentTenant.status)}
            </span>
          </div>
        </div>

        {/* Profile Split Layout */}
        <div className="grid grid-cols-12 gap-8 items-start">
          
          {/* ─── Sidebar (Left) ─── */}
          <aside className="col-span-12 xl:col-span-4 space-y-6">
            
            {/* Primary Details Card */}
            <div className="db-glass-card p-6 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-2xl bg-violet-100 dark:bg-violet-500/15 flex items-center justify-center border-2 border-white dark:border-gray-800 shadow-md overflow-hidden relative group mb-4">
                {currentTenant.user_image || currentTenant.image ? (
                  <img src={currentTenant.user_image || currentTenant.image} alt={currentTenant.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-3xl font-black text-violet-500">
                    {currentTenant.name?.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>

              <h2 className="text-xl font-bold text-gray-800 dark:text-white tracking-tight">{currentTenant.name}</h2>
              {currentTenant.employee_id && (
                <div className="mt-1.5">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold font-mono bg-violet-50 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400 border border-violet-200/30">
                    ID: {currentTenant.employee_id}
                  </span>
                </div>
              )}
              <p className="text-xs text-gray-400 font-medium tracking-wide mt-0.5">{currentTenant.email}</p>
              
              {/* Compliance Score Circular Indicator */}
              <div className="w-full mt-6 pt-6 border-t border-gray-100 dark:border-gray-800 flex flex-col items-center">
                <div className="relative flex items-center justify-center w-28 h-28">
                  {/* SVG circular track */}
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="56" cy="56" r="46" strokeWidth="6" stroke="currentColor" className="text-gray-100 dark:text-gray-800" fill="transparent" />
                    <circle cx="56" cy="56" r="46" strokeWidth="8" stroke="currentColor"
                      className={`${
                        complianceStats.percent === 100 ? 'text-emerald-500' :
                        complianceStats.percent >= 50 ? 'text-amber-500' : 'text-red-500'
                      } transition-all duration-500`}
                      strokeDasharray={2 * Math.PI * 46}
                      strokeDashoffset={2 * Math.PI * 46 * (1 - complianceStats.percent / 100)}
                      strokeLinecap="round" fill="transparent"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center">
                    <span className="text-2xl font-black">{complianceStats.percent}%</span>
                    <span className="text-[9px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Compliance</span>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 w-full text-center">
                  <div className="bg-gray-50/50 dark:bg-gray-800/20 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div className="text-red-500 font-bold text-sm">{complianceStats.expired + (complianceStats.percent < 100 ? complianceStats.missing.length : 0)}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-medium">Alerts / Missing</div>
                  </div>
                  <div className="bg-gray-50/50 dark:bg-gray-800/20 p-2.5 rounded-xl border border-gray-100 dark:border-gray-800">
                    <div className="text-amber-500 font-bold text-sm">{complianceStats.expiringSoon}</div>
                    <div className="text-[10px] text-gray-400 uppercase font-medium">Expiring Soon</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats list */}
            <div className="db-glass-card p-6 space-y-4">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400 uppercase tracking-wider">Nationality</span>
                <span className="font-bold">{currentTenant.nationality || 'Not specified'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400 uppercase tracking-wider">Gender</span>
                <span className="font-bold capitalize">{currentTenant.gender || 'Not specified'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400 uppercase tracking-wider">Date of Birth</span>
                <span className="font-bold">{currentTenant.dob ? new Date(currentTenant.dob).toLocaleDateString() : 'Not specified'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-gray-400 uppercase tracking-wider">Emergency Contact</span>
                <span className="font-bold">{currentTenant.emergency_contact_name || 'Not specified'}</span>
              </div>
            </div>

          </aside>

          {/* ─── Tabs Content (Right) ─── */}
          <main className="col-span-12 xl:col-span-8 space-y-6">
            
            {/* Tab selector menu */}
            <div className="flex gap-1 overflow-x-auto no-scrollbar border-b border-gray-200 dark:border-gray-800">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'personal', label: 'Personal Info' },
                { id: 'passport', label: 'Passport' },
                { id: 'ids', label: 'Government IDs' },
                { id: 'visa', label: 'Residency & Visa' },
                { id: 'docs', label: 'Documents' },
                { id: 'compliance', label: 'Compliance' },
                { id: 'activity', label: 'Activity Log' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-3 border-b-2 text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-all ${
                    activeTab === t.id
                      ? 'border-violet-500 text-violet-600 dark:text-violet-400'
                      : 'border-transparent text-gray-400 hover:text-gray-600 hover:border-gray-300'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Render Tab Contents */}
            <div className="space-y-6">
              
              {/* ── OVERVIEW TAB ── */}
              {activeTab === 'overview' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="db-glass-card p-6 space-y-4">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <ShieldCheck className="text-violet-500" size={18} />
                      Compliance status overview
                    </h3>
                    
                    {complianceStats.percent === 100 ? (
                      <div className="p-4 rounded-xl bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 text-green-700 dark:text-green-400 text-sm flex items-center gap-3">
                        <CheckCircle2 className="shrink-0" />
                        <span>This tenant is 100% compliant. All necessary documentation has been uploaded and details filled out!</span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 text-red-600 dark:text-red-400 text-sm flex items-start gap-3">
                          <AlertTriangle className="shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold block">Incomplete Compliance</span>
                            <span className="text-xs">The following documents/details are missing for this profile:</span>
                            <ul className="list-disc list-inside text-xs mt-2 space-y-1">
                              {complianceStats.missing.map((item, i) => (
                                <li key={i}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Room Assignment section */}
                  <div className="db-glass-card p-6 space-y-4">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <MapPin className="text-violet-500" size={18} />
                      Room Allocation Details
                    </h3>
                    
                    {currentTenant.allocation_status ? (
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700">
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Camp Assignment</div>
                          <div className="text-sm font-bold mt-1 text-gray-800 dark:text-white">{currentTenant.company_name || 'N/A'}</div>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700">
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Room Allocation</div>
                          <div className="text-sm font-bold mt-1 text-gray-800 dark:text-white">Active</div>
                        </div>
                        <div className="p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-700 col-span-2">
                          <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Contract Expiry</div>
                          <div className="text-sm font-bold mt-1 text-gray-800 dark:text-white">
                            {currentTenant.contract_end_date ? new Date(currentTenant.contract_end_date).toLocaleDateString() : 'N/A'}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="p-4 rounded-xl bg-gray-50/50 dark:bg-gray-800/20 border border-gray-200 dark:border-gray-800 text-center text-gray-400 text-sm italic">
                        Tenant is currently unallocated. You can assign rooms from the room list view.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── PERSONAL INFO TAB ── */}
              {activeTab === 'personal' && (
                <div className="db-glass-card p-6 space-y-6 animate-in fade-in duration-200">
                  <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <User className="text-violet-500" size={18} />
                    Personal & emergency details
                  </h3>

                  {/* ── Employee ID ── */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Employee ID (Optional)</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.employee_id || ''}
                        onChange={e => setPersonalForm({ ...personalForm, employee_id: e.target.value })}
                        className={inputCls}
                        placeholder="e.g. EMP001 (Auto-generated if empty)"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>First Name *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.first_name || ''}
                        onChange={e => setPersonalForm({ ...personalForm, first_name: e.target.value })}
                        className={`${inputCls} ${personalErrors.first_name ? 'border-red-500' : ''}`}
                        placeholder="First Name"
                      />
                      {personalErrors.first_name && <p className="text-xs text-red-500 mt-1">{personalErrors.first_name}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Last Name *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.last_name || ''}
                        onChange={e => setPersonalForm({ ...personalForm, last_name: e.target.value })}
                        className={`${inputCls} ${personalErrors.last_name ? 'border-red-500' : ''}`}
                        placeholder="Last Name"
                      />
                      {personalErrors.last_name && <p className="text-xs text-red-500 mt-1">{personalErrors.last_name}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Email Address *</label>
                      <input
                        type="email"
                        disabled={!canEdit}
                        value={personalForm.email || ''}
                        onChange={e => setPersonalForm({ ...personalForm, email: e.target.value })}
                        className={`${inputCls} ${personalErrors.email ? 'border-red-500' : ''}`}
                        placeholder="email@example.com"
                      />
                      {personalErrors.email && <p className="text-xs text-red-500 mt-1">{personalErrors.email}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Phone Number *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.phone || ''}
                        onChange={e => setPersonalForm({ ...personalForm, phone: e.target.value })}
                        className={`${inputCls} ${personalErrors.phone ? 'border-red-500' : ''}`}
                        placeholder="+971..."
                      />
                      {personalErrors.phone && <p className="text-xs text-red-500 mt-1">{personalErrors.phone}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Nationality *</label>
                      <DropdownClassic
                        options={nationalityOptions}
                        disabled={!canEdit}
                        selected={isOtherNationality ? 'Other' : (personalForm.nationality || '')}
                        setSelected={(val) => {
                          if (val === 'Other') {
                            setIsOtherNationality(true);
                            setPersonalForm({ ...personalForm, nationality: otherNationalityVal || 'Other' });
                          } else {
                            setIsOtherNationality(false);
                            setPersonalForm({ ...personalForm, nationality: val });
                          }
                        }}
                      />
                      {isOtherNationality && (
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={otherNationalityVal}
                          onChange={e => {
                            setOtherNationalityVal(e.target.value);
                            setPersonalForm({ ...personalForm, nationality: e.target.value });
                          }}
                          className={`${inputCls} mt-2`}
                          placeholder="Enter nationality"
                        />
                      )}
                      {personalErrors.nationality && <p className="text-xs text-red-500 mt-1">{personalErrors.nationality}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Gender *</label>
                      <DropdownClassic
                        options={genderOptions}
                        disabled={!canEdit}
                        selected={personalForm.gender || ''}
                        setSelected={(val) => setPersonalForm({ ...personalForm, gender: val })}
                      />
                      {personalErrors.gender && <p className="text-xs text-red-500 mt-1">{personalErrors.gender}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Date Of Birth *</label>
                      <SingleDatePicker
                        date={personalForm.dob || ''}
                        disabled={!canEdit}
                        setDate={(val) => setPersonalForm({ ...personalForm, dob: val })}
                        placeholder="Select Date of Birth"
                        className="w-full"
                        maxDate={(() => {
                          const d = new Date();
                          d.setFullYear(d.getFullYear() - 18);
                          return d.toISOString().split('T')[0];
                        })()}
                      />
                      {personalErrors.dob && <p className="text-xs text-red-500 mt-1">{personalErrors.dob}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Company</label>
                      <DropdownClassic
                        options={companyOptions}
                        disabled={!canEdit}
                        selected={companyOptions.find(o => o.value === personalForm.company_id || o.id === personalForm.company_id)?.id || personalForm.company_id || ''}
                        setSelected={(val) => setPersonalForm({ ...personalForm, company_id: val, contract_id: '' })}
                      />
                    </div>
                    {personalForm.company_id ? (
                      <div>
                        <label className={labelCls}>Contract</label>
                        <DropdownClassic
                          options={contractOptions}
                          disabled={!canEdit}
                          selected={contractOptions.find(o => o.value === personalForm.contract_id || o.id === personalForm.contract_id)?.id || personalForm.contract_id || ''}
                          setSelected={(val) => setPersonalForm({ ...personalForm, contract_id: val })}
                        />
                      </div>
                    ) : (
                      <div></div>
                    )}
                  </div>

                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6 grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Emergency Contact Name *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.emergency_contact_name || ''}
                        onChange={e => setPersonalForm({ ...personalForm, emergency_contact_name: e.target.value })}
                        className={`${inputCls} ${personalErrors.emergency_contact_name ? 'border-red-500' : ''}`}
                        placeholder="Contact name"
                      />
                      {personalErrors.emergency_contact_name && <p className="text-xs text-red-500 mt-1">{personalErrors.emergency_contact_name}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Emergency Contact Phone *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={personalForm.emergency_contact_phone || ''}
                        onChange={e => setPersonalForm({ ...personalForm, emergency_contact_phone: e.target.value })}
                        className={`${inputCls} ${personalErrors.emergency_contact_phone ? 'border-red-500' : ''}`}
                        placeholder="+971..."
                      />
                      {personalErrors.emergency_contact_phone && <p className="text-xs text-red-500 mt-1">{personalErrors.emergency_contact_phone}</p>}
                    </div>
                  </div>

                  {canEdit && (
                    <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={savePersonalDetails}
                        disabled={!isPersonalDirty || isSaving}
                        className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold active:scale-95 transition-all shadow-md shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isSaving && <Loader2 size={14} className="animate-spin" />}
                        Save Personal Info
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── PASSPORT TAB ── */}
              {activeTab === 'passport' && (
                <div className="db-glass-card p-6 space-y-6 animate-in fade-in duration-200">
                  <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <FileText className="text-violet-500" size={18} />
                    Passport Information
                  </h3>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Passport Number *</label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={passportForm.passport_no || ''}
                        onChange={e => setPassportForm(prev => ({ ...prev, passport_no: VALIDATION_RULES['Passport'].sanitize(e.target.value), passport_verification_status: 'Pending' }))}
                        className={`${inputCls} ${passportErrors.passport_no ? 'border-red-500' : ''}`}
                        placeholder="Passport Number"
                      />
                      {passportErrors.passport_no && <p className="text-xs text-red-500 mt-1">{passportErrors.passport_no}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Passport Country *</label>
                      <DropdownClassic
                        options={nationalityOptions}
                        disabled={!canEdit}
                        selected={passportForm.passport_country || ''}
                        setSelected={(val) => setPassportForm(prev => ({ ...prev, passport_country: val, passport_verification_status: 'Pending' }))}
                      />
                      {passportErrors.passport_country && <p className="text-xs text-red-500 mt-1">{passportErrors.passport_country}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelCls}>Issue Date *</label>
                      <SingleDatePicker
                        date={passportForm.passport_issue_date || ''}
                        disabled={!canEdit}
                        setDate={(val) => setPassportForm(prev => ({ ...prev, passport_issue_date: val, passport_verification_status: 'Pending' }))}
                        placeholder="Passport issue date"
                        className="w-full"
                      />
                      {passportErrors.passport_issue_date && <p className="text-xs text-red-500 mt-1">{passportErrors.passport_issue_date}</p>}
                    </div>
                    <div>
                      <label className={labelCls}>Expiry Date *</label>
                      <SingleDatePicker
                        date={passportForm.passport_expiry_date || ''}
                        disabled={!canEdit}
                        setDate={(val) => setPassportForm(prev => ({ ...prev, passport_expiry_date: val, passport_verification_status: 'Pending' }))}
                        placeholder="Passport expiry date"
                        className="w-full"
                      />
                      {passportErrors.passport_expiry_date && <p className="text-xs text-red-500 mt-1">{passportErrors.passport_expiry_date}</p>}
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
                    <DocumentUploader
                      label="Passport Scan File Upload *"
                      value={passportForm.passport_image}
                      onChange={(url) => {
                        setPassportForm(prev => ({ 
                          ...prev, 
                          passport_image: url,
                          passport_verification_status: 'Pending'
                        }));
                      }}
                      onRemove={() => {
                        setPassportForm(prev => ({ ...prev, passport_image: '' }));
                      }}
                      folder={`tenants/${id}/passport`}
                      showExpiry={false}
                      disabled={!canEdit}
                      meta={{
                        file_name: getFileName(passportForm.passport_image),
                        verification_status: passportForm.passport_verification_status || 'Pending',
                        uploaded_by: currentTenant.name
                      }}
                      isAdmin={canVerify}
                      onStatusOverride={handlePassportStatus}
                      fileId={passportForm.passport_file_id || currentTenant.passport_file_id}
                    />
                    {passportErrors.passport_image && <p className="text-xs text-red-500 mt-2 font-medium">{passportErrors.passport_image}</p>}
                  </div>

                  {canEdit && (
                    <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={savePassportDetails}
                        disabled={!isPassportDirty || isSaving}
                        className="px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold active:scale-95 transition-all shadow-md shadow-violet-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {isSaving && <Loader2 size={14} className="animate-spin" />}
                        Save Passport Details
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* ── GOVERNMENT IDS TAB ── */}
              {activeTab === 'ids' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <FileDigit className="text-violet-500" size={18} />
                      Government ID Records
                    </h3>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setIdErrors({});
                          setIdModalOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold active:scale-95 transition-all shadow-md shadow-violet-500/20 flex items-center gap-1.5"
                      >
                        <Plus size={14} /> Add ID Record
                      </button>
                    )}
                  </div>

                  {/* ID Cards Repeater */}
                  <div className="space-y-4">
                    {(currentTenant.government_ids || []).map((govtId, idx) => (
                      <div key={govtId._id || govtId.id || idx} className="db-glass-card p-6 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400">
                              {govtId.document_type}
                            </span>
                            <h4 className="text-base font-bold text-gray-800 dark:text-white mt-1.5">{govtId.document_number}</h4>
                            <div className="flex items-center gap-4 text-xs text-gray-400 mt-1 font-medium">
                              <span>Issued: {new Date(govtId.issue_date).toLocaleDateString()}</span>
                              <span>Expires: {new Date(govtId.expiry_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${getStatusBadgeCls(govtId.verification_status)}`}>
                              {govtId.verification_status || 'Pending'}
                            </span>
                            {canDelete && (
                              <button
                                onClick={() => deleteGovtId(govtId._id || govtId.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                title="Delete Record"
                              >
                                <Trash size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        {/* ID scan view */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 dark:border-gray-800 pt-4">
                          <DocumentUploader
                            label="Front Scan"
                            value={govtId.front_file}
                            onChange={(url) => {
                              const updated = currentTenant.government_ids.map(item => {
                                  if (item._id === govtId._id || item.id === govtId.id) return { ...item, front_file: url, verification_status: 'Pending' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { government_ids: updated } }));
                            }}
                            onRemove={() => {
                              const updated = currentTenant.government_ids.map(item => {
                                  if (item._id === govtId._id || item.id === govtId.id) return { ...item, front_file: '' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { government_ids: updated } }));
                            }}
                            showExpiry={false}
                            folder={`tenants/${id}/ids`}
                            meta={{
                              file_name: `${govtId.document_type}_Front`,
                              verification_status: govtId.verification_status || 'Pending'
                            }}
                            isAdmin={canVerify}
                            onStatusOverride={(status, reason) => handleIdStatus(govtId._id || govtId.id, status, reason)}
                            fileId={govtId.front_file_id}
                            disabled={!canEdit}
                          />
                          
                          <DocumentUploader
                            label="Back Scan"
                            value={govtId.back_file}
                            onChange={(url) => {
                              const updated = currentTenant.government_ids.map(item => {
                                  if (item._id === govtId._id || item.id === govtId.id) return { ...item, back_file: url, verification_status: 'Pending' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { government_ids: updated } }));
                            }}
                            onRemove={() => {
                              const updated = currentTenant.government_ids.map(item => {
                                  if (item._id === govtId._id || item.id === govtId.id) return { ...item, back_file: '' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { government_ids: updated } }));
                            }}
                            showExpiry={false}
                            folder={`tenants/${id}/ids`}
                            meta={{
                              file_name: `${govtId.document_type}_Back`,
                              verification_status: govtId.verification_status || 'Pending'
                            }}
                            isAdmin={canVerify}
                            onStatusOverride={(status, reason) => handleIdStatus(govtId._id || govtId.id, status, reason)}
                            fileId={govtId.back_file_id}
                            disabled={!canEdit}
                          />
                        </div>
                      </div>
                    ))}
                    
                    {(currentTenant.government_ids || []).length === 0 && (
                      <div className="p-8 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl text-center text-gray-400 text-sm font-medium">
                        No government ID records uploaded yet. Click "Add ID Record" to add Emirates ID, Aadhaar, Iqama, etc.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── VISA & RESIDENCY TAB ── */}
              {activeTab === 'visa' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <FileText className="text-violet-500" size={18} />
                      Visa & Residency Permits
                    </h3>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setVisaErrors({});
                          setVisaModalOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold active:scale-95 transition-all shadow-md shadow-violet-500/20 flex items-center gap-1.5"
                      >
                        <Plus size={14} /> Add Visa Record
                      </button>
                    )}
                  </div>

                  <div className="space-y-4">
                    {(currentTenant.visa_residency || []).map((visa, idx) => (
                      <div key={visa._id || visa.id || idx} className="db-glass-card p-6 space-y-4">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-violet-100 text-violet-700 dark:bg-violet-500/10 dark:text-violet-400">
                              {visa.visa_type}
                            </span>
                            <h4 className="text-base font-bold text-gray-800 dark:text-white mt-1.5">Visa No: {visa.visa_number}</h4>
                            <div className="flex items-center gap-4 text-xs text-gray-400 mt-1 font-medium">
                              <span>Issued: {new Date(visa.issue_date).toLocaleDateString()}</span>
                              <span>Expires: {new Date(visa.expiry_date).toLocaleDateString()}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${getStatusBadgeCls(visa.verification_status)}`}>
                              {visa.verification_status || 'Pending'}
                            </span>
                            {canDelete && (
                              <button
                                onClick={() => deleteVisa(visa._id || visa.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                                title="Delete Record"
                              >
                                <Trash size={14} />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
                          <DocumentUploader
                            label="Supporting Visa / Residency Document Scan"
                            value={visa.supporting_document}
                            onChange={(url) => {
                              const updated = currentTenant.visa_residency.map(item => {
                                  if (item._id === visa._id || item.id === visa.id) return { ...item, supporting_document: url, verification_status: 'Pending' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { visa_residency: updated } }));
                            }}
                            onRemove={() => {
                              const updated = currentTenant.visa_residency.map(item => {
                                  if (item._id === visa._id || item.id === visa.id) return { ...item, supporting_document: '' };
                                  return item;
                                });
                                dispatch(editTenant({ id, data: { visa_residency: updated } }));
                            }}
                            showExpiry={false}
                            folder={`tenants/${id}/visas`}
                            meta={{
                              file_name: `${visa.visa_type}_Document`,
                              verification_status: visa.verification_status || 'Pending'
                            }}
                            isAdmin={canVerify}
                            onStatusOverride={(status, reason) => handleVisaStatus(visa._id || visa.id, status, reason)}
                            fileId={visa.supporting_document_id}
                            disabled={!canEdit}
                          />
                        </div>
                      </div>
                    ))}
                    
                    {(currentTenant.visa_residency || []).length === 0 && (
                      <div className="p-8 border-2 border-dashed border-gray-200 dark:border-gray-800 rounded-2xl text-center text-gray-400 text-sm font-medium">
                        No Visa / Residency permit records uploaded yet. Click "Add Visa Record" to get started.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── DOCUMENTS TAB ── */}
              {activeTab === 'docs' && (
                <div className="space-y-6 animate-in fade-in duration-200">
                  <div className="flex justify-between items-center">
                    <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                      <FileText className="text-violet-500" size={18} />
                      Generic Supporting Documents
                    </h3>
                    {canEdit && (
                      <button
                        onClick={() => {
                          setDocErrors({});
                          setDocModalOpen(true);
                        }}
                        className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold active:scale-95 transition-all shadow-md shadow-violet-500/20 flex items-center gap-1.5"
                      >
                        <Plus size={14} /> Upload Support Document
                      </button>
                    )}
                  </div>

                  <div className="db-glass-card overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="table-auto w-full text-sm text-left">
                        <thead>
                          <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-gray-100 dark:border-gray-800">
                            <th className="px-4 py-3">Document Name</th>
                            <th className="px-4 py-3">Upload Date</th>
                            <th className="px-4 py-3">Expiry</th>
                            <th className="px-4 py-3">Uploaded By</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800/40">
                          {(currentTenant.documents || []).map((doc, idx) => {
                            const docUrl = doc.file_id
                              ? `${import.meta.env.VITE_API_BASE_URL || ''}/tenant/document-files/${doc.file_id}/download`
                              : doc.file_url;
                            return (
                              <tr key={doc._id || doc.id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/20">
                                <td className="px-4 py-3">
                                  {canDownload ? (
                                    <a href={docUrl} target="_blank" rel="noopener noreferrer" className="font-bold text-violet-600 dark:text-violet-400 hover:underline">
                                      {doc.file_name}
                                    </a>
                                  ) : (
                                    <span className="font-bold text-gray-500 dark:text-gray-400">
                                      {doc.file_name}
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-gray-400">{new Date(doc.upload_date).toLocaleDateString()}</td>
                                <td className="px-4 py-3 text-gray-400">{doc.expiry_date ? new Date(doc.expiry_date).toLocaleDateString() : '—'}</td>
                                <td className="px-4 py-3">{doc.uploaded_by || 'System'}</td>
                                <td className="px-4 py-3">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeCls(doc.verification_status)}`}>
                                    {doc.verification_status || 'Pending'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-right">
                                  <div className="flex gap-2 justify-end">
                                    {canDownload && (
                                      <a href={docUrl} download target="_blank" rel="noopener noreferrer" className="p-1 text-gray-400 hover:text-violet-500 rounded">
                                        <Download size={14} />
                                      </a>
                                    )}
                                    {canVerify && doc.verification_status !== 'Verified' && (
                                      <>
                                        <button onClick={() => handleDocStatus(doc._id || doc.id, 'Verified')} className="p-1 text-gray-400 hover:text-emerald-500 rounded" title="Verify">
                                          <Check size={14} />
                                        </button>
                                        <button onClick={() => handleDocStatus(doc._id || doc.id, 'Rejected')} className="p-1 text-gray-400 hover:text-red-500 rounded" title="Reject">
                                          <Ban size={14} />
                                        </button>
                                      </>
                                    )}
                                    {canDelete && (
                                      <button onClick={() => deleteDoc(doc._id || doc.id)} className="p-1 text-gray-400 hover:text-red-500 rounded">
                                        <Trash size={14} />
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                          
                          {(currentTenant.documents || []).length === 0 && (
                            <tr>
                              <td colSpan="6" className="py-8 text-center text-gray-400 italic">
                                No additional documents uploaded.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* ── COMPLIANCE TAB ── */}
              {activeTab === 'compliance' && (
                <div className="db-glass-card p-6 space-y-6 animate-in fade-in duration-200">
                  <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="text-violet-500" size={18} />
                    Compliance & Document Audit
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/10">
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Passport Scan</div>
                      <div className="flex justify-between items-center mt-3">
                        <span className={`text-xs font-bold ${currentTenant.passport_image ? 'text-green-500' : 'text-red-500'}`}>
                          {currentTenant.passport_image ? 'Uploaded' : 'Missing'}
                        </span>
                        {currentTenant.passport_image && (
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${getStatusBadgeCls(currentTenant.passport_verification_status)}`}>
                            {currentTenant.passport_verification_status || 'Pending'}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/10">
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Government ID Scans</div>
                      <div className="flex justify-between items-center mt-3">
                        <span className={`text-xs font-bold ${(currentTenant.government_ids || []).length > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {(currentTenant.government_ids || []).length > 0 ? `${(currentTenant.government_ids || []).length} ID Record(s)` : 'Missing'}
                        </span>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/10">
                      <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Visa Supporting Docs</div>
                      <div className="flex justify-between items-center mt-3">
                        <span className={`text-xs font-bold ${(currentTenant.visa_residency || []).length > 0 ? 'text-green-500' : 'text-red-500'}`}>
                          {(currentTenant.visa_residency || []).length > 0 ? `${(currentTenant.visa_residency || []).length} Visa Record(s)` : 'Missing'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* List of alert events */}
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6 space-y-4">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Expiry & Status Alerts</h4>
                    
                    {complianceStats.expired > 0 && (
                      <div className="p-3 rounded-lg bg-red-50 dark:bg-red-500/5 border border-red-200 dark:border-red-500/20 text-red-600 dark:text-red-400 text-xs font-medium flex items-center gap-2">
                        <AlertTriangle size={14} className="shrink-0" />
                        <span>Warning: You have {complianceStats.expired} expired document(s) that require immediate renewal!</span>
                      </div>
                    )}

                    {complianceStats.expiringSoon > 0 && (
                      <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 text-amber-700 dark:text-amber-400 text-xs font-medium flex items-center gap-2">
                        <Clock size={14} className="shrink-0" />
                        <span>Notice: You have {complianceStats.expiringSoon} document(s) expiring within 30 days. Please organize renewals soon.</span>
                      </div>
                    )}

                    {complianceStats.expired === 0 && complianceStats.expiringSoon === 0 && (
                      <div className="p-3 rounded-lg bg-green-50 dark:bg-green-500/5 border border-green-200 dark:border-green-500/20 text-green-700 dark:text-green-400 text-xs font-medium flex items-center gap-2">
                        <CheckCircle2 size={14} className="shrink-0" />
                        <span>All uploaded compliance documents are valid and active!</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* ── ACTIVITY LOG TAB ── */}
              {activeTab === 'activity' && (
                <div className="db-glass-card p-6 space-y-4 animate-in fade-in duration-200">
                  <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                    <Clock className="text-violet-500" size={18} />
                    Profile Activity History
                  </h3>

                  <div className="overflow-x-auto max-h-[400px] overflow-y-auto custom-scrollbar">
                    <table className="table-auto w-full text-sm text-left">
                      <thead className="sticky top-0 bg-white dark:bg-gray-800 z-10 shadow-sm">
                        <tr className="text-xs uppercase tracking-wider text-gray-400 border-b border-gray-100 dark:border-gray-800">
                          <th className="px-4 py-3">Event Action</th>
                          <th className="px-4 py-3">Performed By</th>
                          <th className="px-4 py-3 text-right">Date & Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-800/40">
                        {([...(currentTenant.activity_log || [])].reverse()).map((log, idx) => (
                          <tr key={log._id || log.id || idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/20">
                            <td className="px-4 py-3 font-semibold text-gray-800 dark:text-gray-200">{log.action}</td>
                            <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{log.performed_by}</td>
                            <td className="px-4 py-3 text-right text-gray-400">
                              {new Date(log.date).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </td>
                          </tr>
                        ))}
                        
                        {(currentTenant.activity_log || []).length === 0 && (
                          <tr>
                            <td colSpan="3" className="py-8 text-center text-gray-400 italic">
                              No activity records available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>
          </main>
        </div>
      </div>

      {/* ─── MODALS ─── */}
      
      {/* 1. Add Government ID Modal */}
      <ModalBasic id="add-id-modal" modalOpen={idModalOpen} setModalOpen={setIdModalOpen} title="Add Government ID Record">
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div>
            <label className={labelCls}>ID Document Type *</label>
            <DropdownClassic
              options={idTypeOptions}
              selected={newIdForm.document_type}
              setSelected={(val) => setNewIdForm({ ...newIdForm, document_type: val })}
            />
          </div>

          <div>
            <label className={labelCls}>ID Document Number *</label>
            <input
              type="text"
              className={`${inputCls} ${idErrors.document_number ? 'border-red-500' : ''}`}
              placeholder={VALIDATION_RULES[newIdForm.document_type]?.placeholder || 'Enter ID number'}
              value={newIdForm.document_number}
              onChange={(e) => {
                const sanitizeFn = VALIDATION_RULES[newIdForm.document_type]?.sanitize;
                const val = sanitizeFn ? sanitizeFn(e.target.value) : e.target.value;
                setNewIdForm({ ...newIdForm, document_number: val });
              }}
            />
            {idErrors.document_number && <p className="text-xs text-red-500 mt-1">{idErrors.document_number}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Issue Date *</label>
              <SingleDatePicker
                date={newIdForm.issue_date}
                setDate={(val) => setNewIdForm({ ...newIdForm, issue_date: val })}
                placeholder="Issue Date"
                className="w-full"
              />
              {idErrors.issue_date && <p className="text-xs text-red-500 mt-1">{idErrors.issue_date}</p>}
            </div>
            <div>
              <label className={labelCls}>Expiry Date *</label>
              <SingleDatePicker
                date={newIdForm.expiry_date}
                setDate={(val) => setNewIdForm({ ...newIdForm, expiry_date: val })}
                placeholder="Expiry Date"
                className="w-full"
              />
              {idErrors.expiry_date && <p className="text-xs text-red-500 mt-1">{idErrors.expiry_date}</p>}
            </div>
          </div>

          <div className="space-y-4 border-t border-gray-100 dark:border-gray-800 pt-4">
            <DocumentUploader
              label="Front Scan file *"
              value={newIdForm.front_file}
              onChange={(url) => setNewIdForm({ ...newIdForm, front_file: url })}
              onRemove={() => setNewIdForm({ ...newIdForm, front_file: '' })}
              folder={`tenants/${id}/ids`}
              showExpiry={false}
            />
            {idErrors.front_file && <p className="text-xs text-red-500 font-medium">{idErrors.front_file}</p>}

            <DocumentUploader
              label="Back Scan file *"
              value={newIdForm.back_file}
              onChange={(url) => setNewIdForm({ ...newIdForm, back_file: url })}
              onRemove={() => setNewIdForm({ ...newIdForm, back_file: '' })}
              folder={`tenants/${id}/ids`}
              showExpiry={false}
            />
            {idErrors.back_file && <p className="text-xs text-red-500 font-medium">{idErrors.back_file}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-6 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => setIdModalOpen(false)}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700/80 text-gray-500 dark:text-gray-300 font-bold text-xs active:scale-95 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddGovtId}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs active:scale-95 transition-all shadow-md shadow-violet-500/20"
            >
              Add Record
            </button>
          </div>
        </div>
      </ModalBasic>

      {/* 2. Add Visa Modal */}
      <ModalBasic id="add-visa-modal" modalOpen={visaModalOpen} setModalOpen={setVisaModalOpen} title="Add Visa & Residency Permit">
        <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto custom-scrollbar">
          <div>
            <label className={labelCls}>Visa Type *</label>
            <DropdownClassic
              options={visaTypeOptions}
              selected={newVisaForm.visa_type}
              setSelected={(val) => setNewVisaForm({ ...newVisaForm, visa_type: val })}
            />
          </div>

          <div>
            <label className={labelCls}>Visa Number *</label>
            <input
              type="text"
              className={`${inputCls} ${visaErrors.visa_number ? 'border-red-500' : ''}`}
              placeholder="Enter visa number"
              value={newVisaForm.visa_number}
              onChange={(e) => setNewVisaForm({ ...newVisaForm, visa_number: e.target.value })}
            />
            {visaErrors.visa_number && <p className="text-xs text-red-500 mt-1">{visaErrors.visa_number}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Issue Date *</label>
              <SingleDatePicker
                date={newVisaForm.issue_date}
                setDate={(val) => setNewVisaForm({ ...newVisaForm, issue_date: val })}
                placeholder="Issue Date"
                className="w-full"
              />
              {visaErrors.issue_date && <p className="text-xs text-red-500 mt-1">{visaErrors.issue_date}</p>}
            </div>
            <div>
              <label className={labelCls}>Expiry Date *</label>
              <SingleDatePicker
                date={newVisaForm.expiry_date}
                setDate={(val) => setNewVisaForm({ ...newVisaForm, expiry_date: val })}
                placeholder="Expiry Date"
                className="w-full"
              />
              {visaErrors.expiry_date && <p className="text-xs text-red-500 mt-1">{visaErrors.expiry_date}</p>}
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <DocumentUploader
              label="Supporting Visa Scan File *"
              value={newVisaForm.supporting_document}
              onChange={(url) => setNewVisaForm({ ...newVisaForm, supporting_document: url })}
              onRemove={() => setNewVisaForm({ ...newVisaForm, supporting_document: '' })}
              folder={`tenants/${id}/visas`}
              showExpiry={false}
            />
            {visaErrors.supporting_document && <p className="text-xs text-red-500 font-medium mt-2">{visaErrors.supporting_document}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-6 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => setVisaModalOpen(false)}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700/80 text-gray-500 dark:text-gray-300 font-bold text-xs active:scale-95 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddVisa}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs active:scale-95 transition-all shadow-md shadow-violet-500/20"
            >
              Add Record
            </button>
          </div>
        </div>
      </ModalBasic>

      {/* 3. Add Generic Doc Modal */}
      <ModalBasic id="add-doc-modal" modalOpen={docModalOpen} setModalOpen={setDocModalOpen} title="Upload Supporting Document">
        <div className="p-6 space-y-4">
          <div>
            <label className={labelCls}>Document Label Name *</label>
            <input
              type="text"
              className={`${inputCls} ${docErrors.file_name ? 'border-red-500' : ''}`}
              placeholder="e.g. Health Insurance, Tenancy Contract"
              value={newDocForm.file_name}
              onChange={(e) => setNewDocForm({ ...newDocForm, file_name: e.target.value })}
            />
            {docErrors.file_name && <p className="text-xs text-red-500 mt-1">{docErrors.file_name}</p>}
          </div>

          <div>
            <label className={labelCls}>Expiry Date (If applicable)</label>
            <SingleDatePicker
              date={newDocForm.expiry_date}
              setDate={(val) => setNewDocForm({ ...newDocForm, expiry_date: val })}
              placeholder="Expiry Date"
              className="w-full"
            />
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <DocumentUploader
              label="Document Upload File *"
              value={newDocForm.file_url}
              onChange={(url) => setNewDocForm({ ...newDocForm, file_url: url })}
              onRemove={() => setNewDocForm({ ...newDocForm, file_url: '' })}
              folder={`tenants/${id}/support`}
              showExpiry={false}
            />
            {docErrors.file_url && <p className="text-xs text-red-500 font-medium mt-2">{docErrors.file_url}</p>}
          </div>

          <div className="flex justify-end gap-2 pt-6 border-t border-gray-100 dark:border-gray-800">
            <button
              onClick={() => setDocModalOpen(false)}
              className="px-5 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700/80 text-gray-500 dark:text-gray-300 font-bold text-xs active:scale-95 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleAddDoc}
              className="px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs active:scale-95 transition-all shadow-md shadow-violet-500/20"
            >
              Upload Document
            </button>
          </div>
        </div>
      </ModalBasic>

    </div>
  );
}
