import { createSlice } from '@reduxjs/toolkit';
import {
    getContracts,
    getContractById,
    createContract,
    editContract,
    removeContract,
    getContractOccupancy,
    getContractAllocations,
    createContractAllocation,
    updateContractAllocation,
    removeContractAllocation,
    getContractDocuments,
    uploadContractDocument,
    removeContractDocument,
    renewContract,
} from './contractThunk';

const mapContract = (c) => ({
    ...c,
    id: c.id || c._id,
    contractNumber: c.contract_number || '',
    contractName: c.contract_name || '',
    billingModel: c.billing_model || 'Flat Fee',
    currency: c.currency || 'SAR',
    startDate: c.start_date ? new Date(c.start_date).toISOString().split('T')[0] : '',
    endDate: c.end_date ? new Date(c.end_date).toISOString().split('T')[0] : '',
    status: c.status || 'Draft',
    autoRenew: !!c.auto_renew,
    maxHeadCount: c.max_head_count || 0,
    roomCount: c.room_count || 0,
    agreedRate: c.agreed_rate || 0,
    expireAlertDays: c.expire_alert_days !== undefined ? c.expire_alert_days : 30,
    complianceRequired: !!c.compliance_required,
    notes: c.notes || '',
    allocationCount: c.allocationCount || 0,
    linkedTenantsCount: c.linkedTenantsCount || 0,
    // Renewal chain
    isRenewal: c.is_renewal ?? false,
    renewalVersion: c.renewal_version ?? 1,
    renewedFromContractId: c.renewed_from_contract_id || null,
    renewedToContractId: c.renewed_to_contract_id || null,
});

const initialState = {
    contracts: [],
    total: 0,
    status: 'idle',
    error: null,
    currentContract: null,
    currentContractStatus: 'idle',
    occupancySummary: null,
    occupancySummaryStatus: 'idle',
    allocations: [],
    allocationsStatus: 'idle',
    documents: [],
    documentsStatus: 'idle',
};

const contractSlice = createSlice({
    name: 'contracts',
    initialState,
    reducers: {
        clearContractError: (state) => {
            state.error = null;
        },
        clearCurrentContract: (state) => {
            state.currentContract = null;
            state.occupancySummary = null;
            state.allocations = [];
            state.documents = [];
        },
    },
    extraReducers: (builder) => {
        builder
            // ── getContracts ─────────────────────────────────────────────
            .addCase(getContracts.pending, (state) => {
                state.status = 'loading';
                state.error = null;
            })
            .addCase(getContracts.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const p = action.payload;
                let items = [];
                let total = 0;
                if (p?.contracts && Array.isArray(p.contracts)) {
                    items = p.contracts;
                    total = p.total || items.length;
                } else if (p?.items && Array.isArray(p.items)) {
                    items = p.items;
                    total = p.total || items.length;
                } else if (Array.isArray(p)) {
                    items = p;
                    total = p.length;
                } else if (p?.data && Array.isArray(p.data)) {
                    items = p.data;
                    total = p.total || items.length;
                }
                state.contracts = items.map(mapContract);
                state.total = total;
            })
            .addCase(getContracts.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })

            // ── getContractById ──────────────────────────────────────────
            .addCase(getContractById.pending, (state) => {
                state.currentContractStatus = 'loading';
                state.error = null;
            })
            .addCase(getContractById.fulfilled, (state, action) => {
                state.currentContractStatus = 'succeeded';
                const data = action.payload?.data || action.payload;
                if (data) {
                    state.currentContract = mapContract(data);
                }
            })
            .addCase(getContractById.rejected, (state, action) => {
                state.currentContractStatus = 'failed';
                state.error = action.payload;
            })

            // ── createContract ───────────────────────────────────────────
            .addCase(createContract.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(createContract.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const c = action.payload?.data || action.payload;
                if (c) state.contracts.unshift(mapContract(c));
                state.total += 1;
            })
            .addCase(createContract.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })

            // ── editContract ─────────────────────────────────────────────
            .addCase(editContract.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(editContract.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const { id, data } = action.payload;
                const idx = state.contracts.findIndex(c => c.id === id || c._id === id);
                if (idx !== -1 && data) {
                    state.contracts[idx] = mapContract({ ...state.contracts[idx], ...data });
                }
                if (state.currentContract && (state.currentContract.id === id || state.currentContract._id === id)) {
                    state.currentContract = mapContract({ ...state.currentContract, ...data });
                }
            })
            .addCase(editContract.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })

            // ── removeContract ───────────────────────────────────────────
            .addCase(removeContract.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(removeContract.fulfilled, (state, action) => {
                state.status = 'succeeded';
                state.contracts = state.contracts.filter(c => c.id !== action.payload && c._id !== action.payload);
                state.total = Math.max(0, state.total - 1);
            })
            .addCase(removeContract.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            })

            // ── getContractOccupancy ──────────────────────────────────────
            .addCase(getContractOccupancy.pending, (state) => {
                state.occupancySummaryStatus = 'loading';
            })
            .addCase(getContractOccupancy.fulfilled, (state, action) => {
                state.occupancySummaryStatus = 'succeeded';
                state.occupancySummary = action.payload;
            })
            .addCase(getContractOccupancy.rejected, (state) => {
                state.occupancySummaryStatus = 'failed';
            })

            // ── getContractAllocations ────────────────────────────────────
            .addCase(getContractAllocations.pending, (state) => {
                state.allocationsStatus = 'loading';
            })
            .addCase(getContractAllocations.fulfilled, (state, action) => {
                state.allocationsStatus = 'succeeded';
                const p = action.payload;
                state.allocations = Array.isArray(p) ? p : (p?.allocations || p?.data || p?.items || []);
            })
            .addCase(getContractAllocations.rejected, (state) => {
                state.allocationsStatus = 'failed';
            })

            // ── createContractAllocation ─────────────────────────────────
            .addCase(createContractAllocation.fulfilled, (state, action) => {
                const alloc = action.payload?.data || action.payload;
                if (alloc) {
                    state.allocations.push(alloc);
                }
            })

            // ── updateContractAllocation ─────────────────────────────────
            .addCase(updateContractAllocation.fulfilled, (state, action) => {
                const updated = action.payload?.data || action.payload;
                if (updated) {
                    const idx = state.allocations.findIndex(a => a._id === updated._id || a.id === updated.id);
                    if (idx !== -1) {
                        state.allocations[idx] = updated;
                    }
                }
            })

            // ── removeContractAllocation ─────────────────────────────────
            .addCase(removeContractAllocation.fulfilled, (state, action) => {
                state.allocations = state.allocations.filter(a => a._id !== action.payload && a.id !== action.payload);
            })

            // ── getContractDocuments ──────────────────────────────────────
            .addCase(getContractDocuments.pending, (state) => {
                state.documentsStatus = 'loading';
            })
            .addCase(getContractDocuments.fulfilled, (state, action) => {
                state.documentsStatus = 'succeeded';
                const p = action.payload;
                state.documents = Array.isArray(p) ? p : (p?.documents || p?.data || p?.items || []);
            })
            .addCase(getContractDocuments.rejected, (state) => {
                state.documentsStatus = 'failed';
            })

            // ── uploadContractDocument ───────────────────────────────────
            .addCase(uploadContractDocument.fulfilled, (state, action) => {
                const doc = action.payload?.data || action.payload;
                if (doc) {
                    state.documents.push(doc);
                }
            })

            // ── removeContractDocument ───────────────────────────────────────────
            .addCase(removeContractDocument.fulfilled, (state, action) => {
                state.documents = state.documents.filter(d => d._id !== action.payload && d.id !== action.payload);
            })

            // ── renewContract ──────────────────────────────────────────────────
            .addCase(renewContract.pending, (state) => {
                state.status = 'loading';
            })
            .addCase(renewContract.fulfilled, (state, action) => {
                state.status = 'succeeded';
                const c = action.payload?.data || action.payload;
                if (c) state.contracts.unshift(mapContract(c));
                state.total += 1;
            })
            .addCase(renewContract.rejected, (state, action) => {
                state.status = 'failed';
                state.error = action.payload;
            });
    },
});

export const { clearContractError, clearCurrentContract } = contractSlice.actions;
export default contractSlice.reducer;
