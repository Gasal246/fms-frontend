import { createApi } from '@reduxjs/toolkit/query/react';
import axiosInstance from '../../services/axiosInstance';

const axiosBaseQuery = () => async ({ url, method = 'GET', data, params }) => {
  try {
    const response = await axiosInstance({ url, method, data, params });
    return { data: response.data?.data ?? response.data };
  } catch (error) {
    return { error: { status: error.response?.status || 500, data: error.response?.data, message: error.response?.data?.message || error.message } };
  }
};

export const cateringApi = createApi({
  reducerPath: 'cateringApi', baseQuery: axiosBaseQuery(), tagTypes: ['Catering', 'KitchenContext', 'KitchenWorkspace'],
  endpoints: (builder) => ({
    getCateringBootstrap: builder.query({ query: () => ({ url: '/apm/catering/bootstrap' }), providesTags: ['Catering'], keepUnusedDataFor: 120 }),
    saveCateringRecord: builder.mutation({ query: ({ entity, record, isNew }) => ({ url: `/apm/catering/${entity}${isNew ? '' : `/${record.id}`}`, method: isNew ? 'POST' : 'PUT', data: record }), invalidatesTags: ['Catering'] }),
    deleteCateringRecord: builder.mutation({ query: ({ entity, id }) => ({ url: `/apm/catering/${entity}/${id}`, method: 'DELETE' }), invalidatesTags: ['Catering'] }),
    transitionCateringRecord: builder.mutation({ query: ({ entity, id, expectedStatus, version }) => ({ url: `/apm/catering/${entity}/${id}/transition`, method: 'POST', data: { expectedStatus, version } }), invalidatesTags: ['Catering'] }),
    assignWorkSiteStaff: builder.mutation({ query: (data) => ({ url: '/apm/catering/company/work-site-assignments/bulk', method: 'POST', data }), invalidatesTags: ['Catering'] }),
    allocateCompanyStaff: builder.mutation({ query: (data) => ({ url: '/apm/catering/company/staff-allocations/bulk', method: 'POST', data }), invalidatesTags: ['Catering'] }),
    generateDemand: builder.mutation({ query: (serviceDate) => ({ url: '/apm/catering/demands/generate', method: 'POST', data: { serviceDate } }), invalidatesTags: ['Catering'] }),
    createKitchenManager: builder.mutation({ query: (data) => ({ url: '/apm/catering/kitchen-managers', method: 'POST', data }), invalidatesTags: ['Catering', 'KitchenContext'] }),
    updateKitchenManager: builder.mutation({ query: ({ id, ...data }) => ({ url: `/apm/catering/kitchen-managers/${id}`, method: 'PUT', data }), invalidatesTags: ['Catering', 'KitchenContext', 'KitchenWorkspace'] }),
    deleteKitchenManager: builder.mutation({ query: (id) => ({ url: `/apm/catering/kitchen-managers/${id}`, method: 'DELETE' }), invalidatesTags: ['Catering', 'KitchenContext'] }),
    resetKitchenManagerPassword: builder.mutation({ query: ({ id, password }) => ({ url: `/apm/catering/kitchen-managers/${id}/reset-password`, method: 'POST', data: { password } }) }),
    getKitchenContext: builder.query({ query: () => ({ url: '/apm/catering/kitchen/context' }), providesTags: ['KitchenContext'], keepUnusedDataFor: 120 }),
    getKitchenWorkspace: builder.query({ query: (kitchenId) => ({ url: `/apm/catering/kitchen/${kitchenId}/bootstrap` }), providesTags: ['KitchenWorkspace'] }),
    getKitchenDashboard: builder.query({ query: (kitchenId) => ({ url: `/apm/catering/kitchen/${kitchenId}/dashboard` }), providesTags: ['KitchenWorkspace'] }),
    getKitchenPreparationSheet: builder.query({ query: ({ kitchenId, date }) => ({ url: `/apm/catering/kitchen/${kitchenId}/preparation-sheet`, params: { date } }), providesTags: ['KitchenWorkspace'] }),
    getKitchenReport: builder.query({ query: ({ kitchenId, type, from, to }) => ({ url: `/apm/catering/kitchen/${kitchenId}/reports/${type}`, params: { from, to } }), providesTags: ['KitchenWorkspace'] }),
    kitchenOrderAction: builder.mutation({ query: ({ id, ...data }) => ({ url: `/apm/catering/kitchen/orders/${id}/actions`, method: 'POST', data }), invalidatesTags: ['KitchenWorkspace'] }),
    createKitchenDispatch: builder.mutation({ query: (data) => ({ url: '/apm/catering/kitchen/dispatches', method: 'POST', data }), invalidatesTags: ['KitchenWorkspace'] }),
    updateKitchenDispatch: builder.mutation({ query: ({ id, ...data }) => ({ url: `/apm/catering/kitchen/dispatches/${id}`, method: 'PUT', data }), invalidatesTags: ['KitchenWorkspace'] }),
    kitchenDispatchAction: builder.mutation({ query: ({ id, ...data }) => ({ url: `/apm/catering/kitchen/dispatches/${id}/actions`, method: 'POST', data }), invalidatesTags: ['KitchenWorkspace'] }),
  }),
});
export const {
  useGetCateringBootstrapQuery,
  useCreateKitchenManagerMutation,
  useUpdateKitchenManagerMutation,
  useDeleteKitchenManagerMutation,
  useResetKitchenManagerPasswordMutation,
  useGetKitchenContextQuery,
  useGetKitchenWorkspaceQuery,
  useGetKitchenDashboardQuery,
  useGetKitchenPreparationSheetQuery,
  useGetKitchenReportQuery,
  useKitchenOrderActionMutation,
  useCreateKitchenDispatchMutation,
  useUpdateKitchenDispatchMutation,
  useKitchenDispatchActionMutation,
} = cateringApi;
