import apiClient from './apiClient';
import { useLedgerStore } from '../store/ledgerStore';

export const syncService = {
    /**
     * Push local data to the server.
     */
    pushData: async () => {
        const { labourers, groups, entries } = useLedgerStore.getState();

        const payload = {
            labourers,
            groups,
            labour_entries: entries,
        };

        const response = await apiClient.post('/sync/push', payload);
        return response.data;
    },

    /**
     * Pull latest updates from the server.
     */
    pullData: async () => {
        const { lastSyncedAt, syncFromBackend, setLastSyncedAt } = useLedgerStore.getState();

        const response = await apiClient.post('/sync/pull', {
            last_synced_at: lastSyncedAt,
        });

        const { labourers, groups, labour_entries, server_time } = response.data;

        syncFromBackend({
            labourers,
            groups,
            entries: labour_entries,
        });

        setLastSyncedAt(server_time);

        return response.data;
    },

    /**
     * Full sync (Push then Pull).
     */
    performSync: async () => {
        await syncService.pushData();
        return await syncService.pullData();
    }
};
