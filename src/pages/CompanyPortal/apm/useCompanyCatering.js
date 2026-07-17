import { useMemo } from 'react';
import { useSelector } from 'react-redux';

export default function useCompanyCatering() {
  const catering = useSelector((state) => state.catering);
  const auth = useSelector((state) => state.auth);
  const company = catering.masters?.companies?.[0] || { id: '', name: 'Company' };
  const companyId = company.id;
  const staff = useMemo(() => (catering.masters?.tenants || []).filter((tenant) => !companyId || String(tenant.companyId) === String(companyId)), [catering.masters?.tenants, companyId]);
  const workSites = useMemo(() => (catering.workSites || []).filter((site) => !companyId || String(site.companyId) === String(companyId)), [catering.workSites, companyId]);
  return {
    catering, company, companyId, staff, workSites,
    companyUser: auth.user || {}, staffLoading: false, staffError: '',
  };
}
