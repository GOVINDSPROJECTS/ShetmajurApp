import React, { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { syncService } from '../api/syncService';
import { AppState } from 'react-native';
import { useLedgerStore } from '../store/ledgerStore';

const SyncManager = () => {
    useEffect(() => {
        // Sync on app launch if connected
        const initialSync = async () => {
            const state = await NetInfo.fetch();
            if (state.isConnected) {
                console.log('App launched with internet: Syncing...');
                try {
                    await syncService.performSync();
                } catch (e) {
                    console.log('Initial sync failed silently', e);
                }
            }
        };
        initialSync();

        // Listen for network state changes
        const unsubscribeNet = NetInfo.addEventListener(state => {
            if (state.isConnected) {
                console.log('Network became connected: Syncing...');
                syncService.performSync().catch(e => {
                    console.log('Auto-sync failed silently', e);
                });
            }
        });

        // Listen for AppState changes to sync when coming to foreground
        const subscriptionApp = AppState.addEventListener('change', nextAppState => {
            if (nextAppState === 'active') {
                NetInfo.fetch().then(state => {
                    if (state.isConnected) {
                        console.log('App became active: Syncing...');
                        syncService.performSync().catch(e => {
                            console.log('Foreground sync failed silently', e);
                        });
                    }
                });
            }
        });

        // Listen for store changes to trigger push
        const unsubscribeStore = useLedgerStore.subscribe((state, prevState) => {
            // Shallow comparison for Arrays is checking reference equality.
            // Since Zustand updates create new arrays, reference change means data change.
            if (
                state.labourers !== prevState.labourers ||
                state.groups !== prevState.groups ||
                state.entries !== prevState.entries
            ) {
                console.log('Data changed: Triggering background sync...');
                syncService.pushData().catch(e => {
                    console.log('Background sync failed silently', e);
                });
            }
        });

        return () => {
            unsubscribeNet();
            subscriptionApp.remove();
            unsubscribeStore();
        };
    }, []);

    return null; // This component doesn't render anything
};

export default SyncManager;
