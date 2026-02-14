import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Alert } from 'react-native';
import { COLORS, SPACING, SIZES } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import Card from '../../components/ui/Card';
import FilterBar from '../../components/records/FilterBar';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { GroupEntry } from '../../types';
import { format, parseISO, isSameMonth, subMonths, isSameDay } from 'date-fns';
import BigButton from '../../components/ui/BigButton';

import { exportService } from '../../services/exportService';

const RecordsScreen = () => {
    const { entries, labourers } = useLedgerStore();
    const [filter, setFilter] = useState('THIS_MONTH');

    const filteredEntries = useMemo(() => {
        // ... filtering logic same as before ...
        const now = new Date();
        return entries.filter((entry) => {
            const date = parseISO(entry.date);
            switch (filter) {
                case 'TODAY':
                    return isSameDay(date, now);
                case 'THIS_MONTH':
                    return isSameMonth(date, now);
                case 'LAST_MONTH':
                    return isSameMonth(date, subMonths(now, 1));
                case 'ALL':
                default:
                    return true;
            }
        }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [entries, filter]);

    const getLabourerName = (id: string) => {
        return labourers.find((l) => l.id === id)?.name || 'Unknown';
    };

    const handleExport = async (type: 'PDF' | 'CSV') => {
        if (filteredEntries.length === 0) {
            Alert.alert("No Data", "There are no records to export for this period.");
            return;
        }

        try {
            if (type === 'CSV') {
                await exportService.shareCSV(filteredEntries, labourers);
            } else {
                await exportService.sharePDF(filteredEntries, labourers);
            }
        } catch (error) {
            Alert.alert("Export Error", "Failed to share file. Please try again.");
        }
    };

    const renderItem = ({ item }: { item: GroupEntry }) => (
        <Card style={styles.card}>
            <View style={styles.row}>
                <View style={styles.info}>
                    <Text style={styles.name}>{getLabourerName(item.labourId)}</Text>
                    <Text style={styles.date}>{format(parseISO(item.date), 'dd MMM yyyy, hh:mm a')}</Text>
                    {item.weight > 0 && <Text style={styles.detail}>{item.weight} Kg</Text>}
                </View>
                <View style={styles.amountContainer}>
                    <Text style={styles.amount}>₹{item.amount}</Text>
                    <Icon
                        name={item.paid ? "check-circle" : "clock-alert-outline"}
                        size={16}
                        color={item.paid ? COLORS.success : COLORS.warning}
                        style={{ marginTop: 4 }}
                    />
                </View>
            </View>
        </Card>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>History</Text>
                <View style={styles.exportButtons}>
                    <Icon.Button
                        name="file-pdf-box"
                        backgroundColor={COLORS.danger}
                        size={20}
                        onPress={() => handleExport('PDF')}
                    >
                        PDF
                    </Icon.Button>
                    <View style={{ width: 8 }} />
                    <Icon.Button
                        name="file-excel"
                        backgroundColor={COLORS.success}
                        size={20}
                        onPress={() => handleExport('CSV')}
                    >
                        CSV
                    </Icon.Button>
                </View>
            </View>

            <FilterBar currentFilter={filter} onFilterChange={setFilter} />

            <FlatList
                data={filteredEntries}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="file-document-outline" size={64} color={COLORS.border} />
                        <Text style={styles.emptyText}>No records found for this period</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: SPACING.md,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    exportButtons: {
        flexDirection: 'row',
    },
    list: {
        padding: SPACING.md,
    },
    card: {
        marginBottom: SPACING.sm,
        padding: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    date: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
    },
    detail: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginTop: 2,
        fontStyle: 'italic',
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    amount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    emptyContainer: {
        alignItems: 'center',
        marginTop: SPACING.xxl,
        opacity: 0.6,
    },
    emptyText: {
        marginTop: SPACING.md,
        fontSize: 16,
        color: COLORS.textSecondary,
    },
});

export default RecordsScreen;
