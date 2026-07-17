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
  reducerPath: 'cateringApi', baseQuery: axiosBaseQuery(), tagTypes: ['Catering'],
  endpoints: (builder) => ({
    getCateringBootstrap: builder.query({ query: () => ({ url: '/apm/catering/bootstrap' }), providesTags: ['Catering'], keepUnusedDataFor: 120 }),
    saveCateringRecord: builder.mutation({ query: ({ entity, record, isNew }) => ({ url: `/apm/catering/${entity}${isNew ? '' : `/${record.id}`}`, method: isNew ? 'POST' : 'PUT', data: record }), invalidatesTags: ['Catering'] }),
    deleteCateringRecord: builder.mutation({ query: ({ entity, id }) => ({ url: `/apm/catering/${entity}/${id}`, method: 'DELETE' }), invalidatesTags: ['Catering'] }),
    transitionCateringRecord: builder.mutation({ query: ({ entity, id, expectedStatus, version }) => ({ url: `/apm/catering/${entity}/${id}/transition`, method: 'POST', data: { expectedStatus, version } }), invalidatesTags: ['Catering'] }),
    assignWorkSiteStaff: builder.mutation({ query: (data) => ({ url: '/apm/catering/company/work-site-assignments/bulk', method: 'POST', data }), invalidatesTags: ['Catering'] }),
    allocateCompanyStaff: builder.mutation({ query: (data) => ({ url: '/apm/catering/company/staff-allocations/bulk', method: 'POST', data }), invalidatesTags: ['Catering'] }),
    generateDemand: builder.mutation({ query: (serviceDate) => ({ url: '/apm/catering/demands/generate', method: 'POST', data: { serviceDate } }), invalidatesTags: ['Catering'] }),
  }),
});
export const { useGetCateringBootstrapQuery } = cateringApi;
