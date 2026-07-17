import { createApi } from '@reduxjs/toolkit/query/react';
import axiosInstance from '../../services/axiosInstance';

const baseQuery = () => async ({ url, method = 'GET', data, params }) => {
  try { const response = await axiosInstance({ url, method, data, params }); return { data: response.data?.data ?? response.data }; }
  catch (error) { return { error: { status: error.response?.status || 500, data: error.response?.data, message: error.response?.data?.message || error.message } }; }
};

export const companyContextApi = createApi({
  reducerPath: 'companyContextApi', baseQuery: baseQuery(), tagTypes: ['Memberships'],
  endpoints: (builder) => ({
    getCompanyMemberships: builder.query({ query: () => ({ url: '/company-account/memberships' }), providesTags: ['Memberships'] }),
    respondMembership: builder.mutation({ query: ({ id, action, reason }) => ({ url: `/company-account/memberships/${id}/respond`, method: 'POST', data: { action, reason } }), invalidatesTags: ['Memberships'] }),
    switchCompanyContext: builder.mutation({ query: (membershipId) => ({ url: '/company-account/context', method: 'POST', data: { membershipId } }) }),
    searchGlobalCompanies: builder.query({ query: (q) => ({ url: '/company-account/search', params: { q } }) }),
    requestCompanyMembership: builder.mutation({ query: (accountId) => ({ url: '/company-account/memberships', method: 'POST', data: { accountId } }) }),
    validateCompanySetup: builder.query({ query: (token) => ({ url: '/company-account/setup', params: { token } }) }),
    completeCompanySetup: builder.mutation({ query: ({ token, password }) => ({ url: '/company-account/setup', method: 'POST', data: { token, password } }) }),
  }),
});
export const { useGetCompanyMembershipsQuery, useRespondMembershipMutation, useSwitchCompanyContextMutation, useLazySearchGlobalCompaniesQuery, useRequestCompanyMembershipMutation, useValidateCompanySetupQuery, useCompleteCompanySetupMutation } = companyContextApi;

