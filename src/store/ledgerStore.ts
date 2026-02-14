import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from './storage';
import { LedgerStore, Labourer, CottonGroup, GroupEntry } from '../types';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid';

export const useLedgerStore = create<LedgerStore>()(
    persist(
        (set, get) => ({
            labourers: [],
            groups: [],
            entries: [],
            lastSyncedAt: null,

            setLastSyncedAt: (date) => set({ lastSyncedAt: date }),

            syncFromBackend: (data) => {
                // Merging logic (Server wins on conflict for simplicity in V1)
                set((state) => ({
                    labourers: data.labourers.length > 0 ? data.labourers : state.labourers,
                    groups: data.groups.length > 0 ? data.groups : state.groups,
                    entries: data.entries.length > 0 ? data.entries : state.entries,
                }));
            },

            seedDummyData: () => {
                const l1Id = uuidv4();
                const l2Id = uuidv4();
                const g1Id = uuidv4();

                const dummyLabourers: Labourer[] = [
                    { id: l1Id, name: 'Suresh Patil', totalEarnings: 1200, totalPaid: 500, pendingAmount: 700 },
                    { id: l2Id, name: 'Ramesh Deshmukh', totalEarnings: 800, totalPaid: 800, pendingAmount: 0 },
                ];

                const dummyGroups: CottonGroup[] = [
                    { id: g1Id, name: 'Main Farm Group', ratePerKg: 10, source: 'LOCAL', transportChargePerDay: 100, labourerIds: [l1Id, l2Id], totalCotton: 200, status: 'RUNNING' },
                ];

                const dummyEntries: GroupEntry[] = [
                    { id: uuidv4(), groupId: g1Id, labourId: l1Id, date: new Date().toISOString(), weight: 120, amount: 1200, paid: false },
                    { id: uuidv4(), groupId: g1Id, labourId: l2Id, date: new Date().toISOString(), weight: 80, amount: 800, paid: true, paymentDate: new Date().toISOString() },
                ];

                set({
                    labourers: dummyLabourers,
                    groups: dummyGroups,
                    entries: dummyEntries,
                    lastSyncedAt: null,
                });
            },

            addLabourer: (name: string) => {
                const id = uuidv4();
                const newLabourer: Labourer = {
                    id,
                    name,
                    totalEarnings: 0,
                    totalPaid: 0,
                    pendingAmount: 0,
                };
                set((state) => ({ labourers: [...state.labourers, newLabourer] }));
                return id;
            },

            updateLabourer: (updated) => {
                set((state) => ({
                    labourers: state.labourers.map((l) =>
                        l.id === updated.id ? { ...l, ...updated } : l
                    ),
                }));
            },

            addGroup: (groupData) => {
                const id = uuidv4();
                const newGroup: CottonGroup = {
                    ...groupData,
                    id,
                    totalCotton: 0,
                    labourerIds: groupData.labourerIds || [],
                    status: 'RUNNING',
                };
                set((state) => ({ groups: [...state.groups, newGroup] }));
                return id;
            },

            updateGroup: (updated) => {
                set((state) => ({
                    groups: state.groups.map((g) =>
                        g.id === updated.id ? { ...g, ...updated } : g
                    ),
                }));
            },

            deleteGroup: (id) => {
                set((state) => ({
                    groups: state.groups.filter((g) => g.id !== id),
                    entries: state.entries.filter((e) => e.groupId !== id),
                }));
            },

            addLabourerToGroup: (groupId, labourId) => {
                set((state) => ({
                    groups: state.groups.map((g) =>
                        g.id === groupId
                            ? { ...g, labourerIds: [...new Set([...(g.labourerIds || []), labourId])] }
                            : g
                    ),
                }));
            },

            addLabourersToGroup: (groupId, labourIds) => {
                set((state) => ({
                    groups: state.groups.map((g) =>
                        g.id === groupId
                            ? { ...g, labourerIds: [...new Set([...(g.labourerIds || []), ...labourIds])] }
                            : g
                    ),
                }));
            },

            removeLabourerFromGroup: (groupId: string, labourId: string) => {
                set((state) => ({
                    groups: state.groups.map((g) =>
                        g.id === groupId
                            ? { ...g, labourerIds: (g.labourerIds || []).filter((id) => id !== labourId) }
                            : g
                    ),
                }));
            },

            addEntry: (entryData) => {
                const { groups, labourers, entries } = get();
                const group = groups.find((g) => g.id === entryData.groupId);
                if (!group) return;

                const amount = entryData.weight * group.ratePerKg;
                const newEntry: GroupEntry = {
                    ...entryData,
                    id: uuidv4(),
                    amount,
                    paid: false,
                };

                // Update labourer totals
                const updatedLabourers = labourers.map((l) => {
                    if (l.id === entryData.labourId) {
                        const newTotalEarnings = l.totalEarnings + amount;
                        return {
                            ...l,
                            totalEarnings: newTotalEarnings,
                            pendingAmount: newTotalEarnings - l.totalPaid,
                        };
                    }
                    return l;
                });

                // Update group total cotton
                const updatedGroups = groups.map((g) => {
                    if (g.id === group.id) {
                        return { ...g, totalCotton: g.totalCotton + entryData.weight };
                    }
                    return g;
                });

                set({
                    entries: [...entries, newEntry],
                    labourers: updatedLabourers,
                    groups: updatedGroups,
                });
            },

            deleteEntry: (id) => {
                const { entries, labourers, groups } = get();
                const entryToRemove = entries.find((e) => e.id === id);
                if (!entryToRemove) return;

                // Reverse labourer totals
                const updatedLabourers = labourers.map((l) => {
                    if (l.id === entryToRemove.labourId) {
                        const newTotalEarnings = l.totalEarnings - entryToRemove.amount;
                        // If it was already paid, we assume the payment was already recorded separately or it's a mistake.
                        // In V1, we just subtract from pending too.
                        return {
                            ...l,
                            totalEarnings: newTotalEarnings,
                            pendingAmount: newTotalEarnings - l.totalPaid,
                        };
                    }
                    return l;
                });

                // Reverse group total cotton
                const updatedGroups = groups.map((g) => {
                    if (g.id === entryToRemove.groupId) {
                        return { ...g, totalCotton: Math.max(0, g.totalCotton - entryToRemove.weight) };
                    }
                    return g;
                });

                set({
                    entries: entries.filter((e) => e.id !== id),
                    labourers: updatedLabourers,
                    groups: updatedGroups,
                });
            },

            markAsPaid: (labourId, groupEntryId) => {
                const { entries, labourers } = get();

                let totalToMarkAsPaid = 0;
                const updatedEntries = entries.map((e) => {
                    if (e.labourId === labourId && (!groupEntryId || e.id === groupEntryId) && !e.paid) {
                        totalToMarkAsPaid += e.amount;
                        return { ...e, paid: true, paymentDate: new Date().toISOString() };
                    }
                    return e;
                });

                const updatedLabourers = labourers.map((l) => {
                    if (l.id === labourId) {
                        const newTotalPaid = l.totalPaid + totalToMarkAsPaid;
                        return {
                            ...l,
                            totalPaid: newTotalPaid,
                            pendingAmount: l.totalEarnings - newTotalPaid,
                        };
                    }
                    return l;
                });

                set({ entries: updatedEntries, labourers: updatedLabourers });
            },
        }),
        {
            name: 'ledger-storage',
            storage: createJSONStorage(() => mmkvStorage),
        }
    )
);
