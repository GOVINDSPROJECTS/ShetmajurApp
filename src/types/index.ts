export interface Labourer {
    id: string;
    name: string;
    totalEarnings: number;
    totalPaid: number;
    pendingAmount: number;
}

export type LabourSource = 'LOCAL' | 'OUTSIDE';

export interface GroupEntry {
    id: string;
    groupId: string;
    labourId: string;
    date: string;
    weight: number; // in kg
    amount: number;
    paid: boolean;
    paymentDate?: string;
}

export interface CottonGroup {
    id: string;
    name: string;
    ratePerKg: number;
    source: LabourSource;
    transportChargePerDay: number;
    labourerIds: string[]; // List of labourers currently in this group
    totalCotton: number;
    status: 'RUNNING' | 'PAID' | 'COMPLETED';
}

export interface LedgerStore {
    labourers: Labourer[];
    groups: CottonGroup[];
    entries: GroupEntry[];
    lastSyncedAt: string | null;

    // Actions
    addLabourer: (name: string) => string;
    updateLabourer: (labourer: Partial<Labourer> & { id: string }) => void;

    addGroup: (group: Omit<CottonGroup, 'id' | 'totalCotton' | 'status'>) => string;
    updateGroup: (group: Partial<CottonGroup> & { id: string }) => void;
    deleteGroup: (id: string) => void;

    addLabourerToGroup: (groupId: string, labourId: string) => void;
    addLabourersToGroup: (groupId: string, labourIds: string[]) => void;
    removeLabourerFromGroup: (groupId: string, labourId: string) => void;

    addEntry: (entry: Omit<GroupEntry, 'id' | 'amount' | 'paid'>) => void;
    deleteEntry: (id: string) => void;
    markAsPaid: (labourId: string, groupEntryId?: string) => void;

    setLastSyncedAt: (date: string) => void;
    syncFromBackend: (data: {
        labourers: any[];
        groups: any[];
        entries: any[];
    }) => void;

    seedDummyData: () => void;
}
