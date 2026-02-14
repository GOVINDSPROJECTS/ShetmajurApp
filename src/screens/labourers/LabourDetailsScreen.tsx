import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Alert,
    Modal,
    ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import { ReportService } from '../../services/reportService';

const LabourDetailsScreen = ({ route }: any) => {
    const { labourId } = route.params;
    const { t } = useTranslation();
    const { labourers, entries, groups, markAsPaid, deleteEntry } = useLedgerStore();

    const [paymentModalVisible, setPaymentModalVisible] = useState(false);

    const labourer = labourers.find((l) => l.id === labourId);
    if (!labourer) return null;

    const labourEntries = entries
        .filter((e) => e.labourId === labourId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const handleExport = () => {
        Alert.alert(
            t('groups.export'),
            t('common.confirm'),
            [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('common.csv'), onPress: () => ReportService.generateLabourerCSV(labourer, labourEntries, groups) },
                {
                    text: t('common.pdf'),
                    onPress: () => ReportService.generateLabourerPDF(labourer, labourEntries, groups)
                },
            ]
        );
    };

    const handleDeleteEntry = (entryId: string) => {
        Alert.alert(
            'Delete Entry',
            'Are you sure you want to delete this work recording? This will update the total earnings and pending amount.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        deleteEntry(entryId);
                    }
                },
            ]
        );
    };

    const handleMarkPaid = () => {
        Alert.alert(
            t('common.confirm'),
            `Are you sure you want to mark all pending entries as paid for ${labourer.name}?`,
            [
                { text: t('common.cancel'), style: 'cancel' },
                {
                    text: t('common.save'),
                    onPress: () => {
                        markAsPaid(labourId);
                        Alert.alert('Success', 'Payments recorded!');
                    }
                },
            ]
        );
    };

    const renderEntry = ({ item }: any) => {
        const group = groups.find((g) => g.id === item.groupId);
        return (
            <View style={styles.entryCard}>
                <View style={styles.entryHeader}>
                    <Text style={styles.entryDate}>{item.date}</Text>
                    <View style={styles.entryActions}>
                        <TouchableOpacity onPress={() => handleDeleteEntry(item.id)} style={styles.deleteEntryButton}>
                            <Text style={styles.deleteEntryText}>Delete</Text>
                        </TouchableOpacity>
                        <View style={[styles.statusBadge, item.paid ? styles.paidBadge : styles.pendingBadge]}>
                            <Text style={styles.statusText}>{item.paid ? t('common.paid') : t('common.pending')}</Text>
                        </View>
                    </View>
                </View>
                <View style={styles.entryBody}>
                    <View>
                        <Text style={styles.groupName}>{group?.name || 'Unknown Group'}</Text>
                        <Text style={styles.weightText}>{item.weight} KG</Text>
                    </View>
                    <Text style={styles.amountText}>₹{item.amount}</Text>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <Text style={styles.title}>{labourer.name}</Text>
                    <TouchableOpacity onPress={handleExport} style={styles.exportButton}>
                        <Text style={styles.exportButtonText}>Export</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.statsRow}>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{t('common.total')}</Text>
                        <Text style={styles.statValue}>₹{labourer.totalEarnings}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{t('common.paid')}</Text>
                        <Text style={[styles.statValue, { color: COLORS.paid }]}>₹{labourer.totalPaid}</Text>
                    </View>
                    <View style={styles.statBox}>
                        <Text style={styles.statLabel}>{t('common.pending')}</Text>
                        <Text style={[styles.statValue, { color: COLORS.pending }]}>₹{labourer.pendingAmount}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.content}>
                <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>Work History</Text>
                    {labourer.pendingAmount > 0 && (
                        <TouchableOpacity style={styles.payButton} onPress={handleMarkPaid}>
                            <Text style={styles.payButtonText}>Mark All Paid</Text>
                        </TouchableOpacity>
                    )}
                </View>

                <FlatList
                    data={labourEntries}
                    keyExtractor={(item) => item.id}
                    renderItem={renderEntry}
                    contentContainerStyle={styles.list}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No work entries found for this labourer.</Text>
                    }
                />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: SPACING.lg,
        backgroundColor: COLORS.primary,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    exportButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: ROUNDNESS.sm,
        borderWidth: 1,
        borderColor: COLORS.white,
    },
    exportButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    statsRow: {
        flexDirection: 'row',
        marginTop: SPACING.lg,
        gap: SPACING.md,
    },
    statBox: {
        flex: 1,
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
    },
    statLabel: {
        color: COLORS.white,
        fontSize: 10,
        opacity: 0.8,
        textTransform: 'uppercase',
    },
    statValue: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 4,
    },
    content: {
        flex: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    payButton: {
        backgroundColor: COLORS.paid,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: ROUNDNESS.sm,
    },
    payButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 12,
    },
    list: {
        padding: SPACING.md,
    },
    entryCard: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        marginBottom: SPACING.md,
        elevation: 1,
    },
    entryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
        paddingBottom: 4,
    },
    entryDate: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    entryActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    deleteEntryButton: {
        paddingHorizontal: 8,
        paddingVertical: 2,
    },
    deleteEntryText: {
        color: COLORS.pending,
        fontSize: 10,
        fontWeight: 'bold',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    pendingBadge: {
        backgroundColor: 'rgba(211, 47, 47, 0.1)',
    },
    paidBadge: {
        backgroundColor: 'rgba(56, 142, 60, 0.1)',
    },
    statusText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    entryBody: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    groupName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    weightText: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    amountText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: SPACING.xl,
        color: COLORS.textSecondary,
    },
});

export default LabourDetailsScreen;
