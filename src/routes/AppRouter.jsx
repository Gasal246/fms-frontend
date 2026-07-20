import { lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import MainLayout from "../layouts/MainLayout";
import { ROLES } from "../utils/constants";

const RoleHome = lazy(() => import('./RoleHome'));
const Signup = lazy(() => import('../pages/CustomPages/Signup'))
const Login01 = lazy(() => import('../pages/CustomPages/LoginSteps/Login01'))
const Login03 = lazy(() => import('../pages/CustomPages/LoginSteps/Login03'))
const Login02 = lazy(() => import('../pages/CustomPages/LoginSteps/Login02'))
const Sites = lazy(() => import('../pages/sites/Sites'))

const Buildings = lazy(() => import('../pages/Buildings/buildings'))
const Tenants = lazy(() => import('../pages/tenants/Tenants'))
const TenantProfile = lazy(() => import('../pages/tenants/TenantProfile'))
const BlockedTenants = lazy(() => import('../pages/tenants/BlockedTenants'))
const AllocationHistory = lazy(() => import('../pages/tenants/AllocationHistory'))
const Rooms = lazy(() => import('../pages/Rooms/rooms'))
const RoomDetails = lazy(() => import('../pages/Rooms/RoomDetails'))
const BulkAllocation = lazy(() => import('../pages/bulkAllocation/BulkAllocation'))
const CheckInOutDesk = lazy(() => import('../pages/CheckInOut/CheckInOutDesk'))
const Coordinators = lazy(() => import('../pages/coordinators/Coordinators'));
const Technicians = lazy(() => import('../pages/technicians/Technicians'));
const Attendance = lazy(() => import('../pages/Attendance/Attendance'));
const RolesAndPermissions = lazy(() => import('../pages/roles/RolesAndPermissions'))
const UserProfile = lazy(() => import('../pages/Profile/UserProfile'))
const CountryStates = lazy(() => import('../pages/CountryStates/CountryStates'))
const Companies = lazy(() => import('../pages/companies/Companies'))
const ClientCompanyRooms = lazy(() => import('../pages/companies/ClientCompanyRooms'))
const ClientCompanyTenants = lazy(() => import('../pages/companies/ClientCompanyTenants'))
const CompanyDetail = lazy(() => import('../pages/companies/CompanyDetail'))
const CompanyFormPage = lazy(() => import('../pages/companies/CompanyFormPage'))
const Documentation = lazy(() => import('../pages/Documentation'))

// Contracts pages
const Contracts = lazy(() => import('../pages/contracts/Contracts'))
const ContractFormPage = lazy(() => import('../pages/contracts/ContractFormPage'))
const ContractDetail = lazy(() => import('../pages/contracts/ContractDetail'))
const ApprovalsInbox = lazy(() => import('../pages/contracts/ApprovalsInbox'))

// Custom Fields Configuration Builder
const CustomFields = lazy(() => import('../pages/customFields/CustomFields'))

// Tenant Bulk Import pages
const TenantImportWizard = lazy(() => import('../pages/tenantImport/TenantImportWizard'))
const TenantImportPreview = lazy(() => import('../pages/tenantImport/TenantImportPreview'))

// Guest Management
const Guests = lazy(() => import('../pages/guests/Guests'))

// APM Catering Management
const APMDashboard = lazy(() => import('../pages/apm/APMDashboard'))
const CateringLayout = lazy(() => import('../pages/apm/catering/CateringLayout'))
const CateringDashboard = lazy(() => import('../pages/apm/catering/DashboardAndSetup'))
const CateringSetup = lazy(() => import('../pages/apm/catering/DashboardAndSetup').then(m => ({ default: m.CateringSetup })))
const KitchensPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.KitchensPage })))
const KitchenDetailsPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.KitchenDetailsPageV2 })))
const KitchenManagersPage = lazy(() => import('../pages/apm/catering/KitchenManagersPage'))
const DiningAreasPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.DiningAreasPage })))
const CountersPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.CountersPage })))
const MachinesPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.MachinesPage })))
const CounterStaffPage = lazy(() => import('../pages/apm/catering/SetupManagement').then(m => ({ default: m.CounterStaffPage })))
const TenantAllocationsPage = lazy(() => import('../pages/apm/catering/Allocations').then(m => ({ default: m.TenantAllocationsPage })))
const CompanyAllocationsPage = lazy(() => import('../pages/apm/catering/Allocations').then(m => ({ default: m.CompanyAllocationsPage })))
const DemandPlanningPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.DemandPlanningPage })))
const KitchenOrdersPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.KitchenOrdersPage })))
const DispatchesPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.DispatchesPage })))
const PreordersPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.PreordersPage })))
const WastagePage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.WastagePage })))
const SyncMonitorPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.SyncMonitorPage })))
const CateringReportsPage = lazy(() => import('../pages/apm/catering/Operations').then(m => ({ default: m.CateringReportsPage })))


// ── Company Portal ────────────────────────────────────────────
const CompanyAccountSetup = lazy(() => import('../pages/CompanyPortal/auth/CompanyAccountSetup'))
const CompanyAPMDashboard = lazy(() => import('../pages/CompanyPortal/apm/CompanyAPMDashboard'))
const CompanyCateringLayout = lazy(() => import('../pages/CompanyPortal/apm/CompanyCateringLayout'))
const CompanyCateringOverview = lazy(() => import('../pages/CompanyPortal/apm/CompanyCateringOverview'))
const CompanyWorkSites = lazy(() => import('../pages/CompanyPortal/apm/CompanyWorkSites'))
const CompanyWorkSiteStaff = lazy(() => import('../pages/CompanyPortal/apm/CompanyWorkSiteStaff'))
const CompanyCateringAllocation = lazy(() => import('../pages/CompanyPortal/apm/CompanyCateringAllocation'))
const CompanyCateringReports = lazy(() => import('../pages/CompanyPortal/apm/CompanyCateringReports'))

// Kitchen Manager Portal
const KitchenManagerLayout = lazy(() => import('../pages/KitchenPortal/KitchenManagerLayout'))
const KitchenDashboard = lazy(() => import('../pages/KitchenPortal/KitchenDashboard'))
const KitchenOrders = lazy(() => import('../pages/KitchenPortal/KitchenOrders'))
const KitchenPreparationSheet = lazy(() => import('../pages/KitchenPortal/KitchenPreparationSheet'))
const KitchenDispatches = lazy(() => import('../pages/KitchenPortal/KitchenDispatches'))
const KitchenReports = lazy(() => import('../pages/KitchenPortal/KitchenReports'))

import ProtectedRoute from "./ProtectedRoute";
import KitchenRoleBoundary from './KitchenRoleBoundary';
import PageNotFound from "../pages/Pagenotfound";

const Unauthorized = lazy(() => import('../pages/Unauthorized'));

function AppRouter() {

  return (
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route element={<KitchenRoleBoundary />}>
        <Route element={<MainLayout />}>
          {/* Sites & Country States - Restricted to Client Admin only */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ROLE_CLIENT_ADMIN]} />}>
            <Route path="/client/sites" element={<Sites />} />
            <Route path="/client/country_states" element={<CountryStates />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission="view_room" />}>
            <Route path="/client/buildings" element={<Buildings />} />
            <Route path="/client/rooms" element={<Rooms />} />
            <Route path="/client/rooms/bulk-allocation" element={<BulkAllocation />} />
            <Route path="/client/rooms/:id" element={<RoomDetails />} />
          </Route>

          {/* Dashboard - General access for authenticated users */}
          <Route exact path="/" element={<RoleHome />} />

          {/* Tenants */}
          <Route element={<ProtectedRoute requiredPermission="view_tenant" />}>
            <Route path="/client/tenants" element={<Tenants />} />
            <Route path="/client/tenants/:id" element={<TenantProfile />} />
            <Route path="/client/tenants/blocked" element={<BlockedTenants />} />
            <Route path="/client/tenants/history" element={<AllocationHistory />} />
            <Route path="/client/guests" element={<Guests />} />
          </Route>

          {/* Companies — accessible to all authenticated Client Admin users */}
          <Route path="/client/companies" element={<Companies />} />
          <Route path="/client/companies/create" element={<CompanyFormPage />} />
          <Route path="/client/companies/edit/:id" element={<CompanyFormPage />} />
          <Route path="/client/companies/rooms" element={<ClientCompanyRooms />} />
          <Route path="/client/companies/tenants" element={<ClientCompanyTenants />} />
          <Route path="/client/companies/:id" element={<CompanyDetail />} />

          {/* Contracts — commercial billing management */}
          <Route element={<ProtectedRoute requiredPermission="view_contract" />}>
            <Route path="/client/contracts" element={<Contracts />} />
            <Route path="/client/contracts/create" element={<ContractFormPage />} />
            <Route path="/client/contracts/edit/:id" element={<ContractFormPage />} />
            <Route path="/client/contracts/approvals" element={<ApprovalsInbox />} />
            <Route path="/client/contracts/:id" element={<ContractDetail />} />
          </Route>

          {/* Custom Fields configuration builder */}
          <Route path="/client/custom-fields" element={<CustomFields />} />

          {/* Bulk tenant imports wizard and validations preview */}
          <Route path="/client/tenants/import" element={<TenantImportWizard />} />
          <Route path="/client/tenants/import/:id/preview" element={<TenantImportPreview />} />

          {/* Attendance (Tenant access allows monitoring attendance) */}
          <Route element={<ProtectedRoute requiredPermission="view_tenant" />}>
            <Route path="/client/check-in-out" element={<CheckInOutDesk />} />
            <Route path="/client/attendance" element={<Attendance />} />
          </Route>

          {/* Staff */}
          <Route element={<ProtectedRoute requiredPermission="view_staff" />}>
            <Route path="/client/coordinators" element={<Coordinators />} />
            <Route path="/client/technicians" element={<Technicians />} />
          </Route>

          {/* Roles/Permissions */}
          <Route element={<ProtectedRoute requiredPermission="view_role" />}>
            <Route path="/client/roles" element={<RolesAndPermissions />} />
          </Route>

          {/* Profile */}
          <Route path="/client/profile" element={<UserProfile />} />

          {/* Documentation */}
          <Route path="/client/documentation" element={<Documentation />} />

          {/* APM — Client Admin-only service workspace */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ROLE_CLIENT_ADMIN]} />}>
            <Route path="/client/apm" element={<APMDashboard />} />
            <Route path="/client/apm/catering" element={<CateringLayout />}>
              <Route index element={<CateringDashboard />} />
              <Route path="setup" element={<CateringSetup />} />
              <Route path="kitchens" element={<KitchensPage />} />
              <Route path="kitchens/:kitchenId" element={<KitchenDetailsPage />} />
              <Route path="kitchen-managers" element={<KitchenManagersPage />} />
              <Route path="dining-areas" element={<DiningAreasPage />} />
              <Route path="counters" element={<CountersPage />} />
              <Route path="machines" element={<MachinesPage />} />
              <Route path="counter-staffs" element={<CounterStaffPage />} />
              <Route path="tenants" element={<TenantAllocationsPage />} />
              <Route path="company-allocations" element={<CompanyAllocationsPage />} />
              <Route path="demand-planning" element={<DemandPlanningPage />} />
              <Route path="kitchen-orders" element={<KitchenOrdersPage />} />
              <Route path="dispatches" element={<DispatchesPage />} />
              <Route path="preorders" element={<PreordersPage />} />
              <Route path="wastage" element={<WastagePage />} />
              <Route path="sync-monitor" element={<SyncMonitorPage />} />
              <Route path="reports" element={<CateringReportsPage />} />
            </Route>
          </Route>

          {/* APM — Company role workspace inside the main portal shell */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ROLE_COMPANY]} />}>
            <Route path="/company/apm" element={<CompanyAPMDashboard />} />
            <Route path="/company/apm/catering" element={<CompanyCateringLayout />}>
              <Route index element={<CompanyCateringOverview />} />
              <Route path="work-sites" element={<CompanyWorkSites />} />
              <Route path="work-sites/:workSiteId/staffs" element={<CompanyWorkSiteStaff />} />
              <Route path="allocation" element={<CompanyCateringAllocation />} />
              <Route path="reports" element={<CompanyCateringReports />} />
            </Route>
          </Route>

          {/* APM Catering — Kitchen Manager scoped workspace */}
          <Route element={<ProtectedRoute allowedRoles={[ROLES.ROLE_KITCHEN_MANAGER]} />}>
            <Route path="/kitchen" element={<KitchenManagerLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<KitchenDashboard />} />
              <Route path="orders" element={<KitchenOrders />} />
              <Route path="preparation-sheet" element={<KitchenPreparationSheet />} />
              <Route path="dispatches" element={<KitchenDispatches />} />
              <Route path="reports" element={<KitchenReports />} />
            </Route>
            <Route path="/kitchen/profile" element={<UserProfile />} />
          </Route>
        </Route>
        </Route>
      </Route>

      <Route path="/signup" element={<Signup />} />
      <Route path="/login" element={<Login01 />} />
      <Route path="/onboarding-02" element={<Login02 />} />
      <Route path="/onboarding-03" element={<Login03 />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Legacy standalone Company URLs now use the authenticated main portal. */}
      <Route path="/company/login" element={<Navigate to="/login" replace />} />
      <Route path="/company/setup" element={<CompanyAccountSetup />} />
      <Route path="/company/dashboard" element={<Navigate to="/" replace />} />
      <Route path="/company/rooms" element={<Navigate to="/client/rooms" replace />} />
      <Route path="/company/tenants" element={<Navigate to="/client/tenants" replace />} />

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
}

export default AppRouter;
