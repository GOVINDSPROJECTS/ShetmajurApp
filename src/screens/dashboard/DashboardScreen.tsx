import React, { useMemo, useState } from 'react';
import { View, StyleSheet, ScrollView, StatusBar, Text } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import StatCard from '../../components/dashboard/StatCard';
import RecentActivity from '../../components/dashboard/RecentActivity';
import BigButton from '../../components/ui/BigButton';
import AddEntryModal from '../../components/dashboard/AddEntryModal';
import { useLedgerStore } from '../../store/ledgerStore';
import { parseISO, isSameDay } from 'date-fns';
import { useTranslation } from 'react-i18next';

const DashboardScreen = ({ navigation }: any) => {
    const { entries, labourers } = useLedgerStore();
    const { t } = useTranslation();
    const [isAddEntryVisible, setAddEntryVisible] = useState(false);

    const stats = useMemo(() => {
        const today = new Date();
        let totalExpenses = 0;
        let workCount = 0;

        entries.forEach((entry) => {
            const entryDate = parseISO(entry.date);
            if (isSameDay(entryDate, today)) {
                totalExpenses += entry.amount;
                workCount += 1;
            }
        });

        return { totalExpenses, workCount };
    }, [entries]);

    return (
        <View style={styles.container}>
            <StatusBar backgroundColor={COLORS.primary} barStyle="light-content" />

            {/* Header / Brand Area */}
            <View style={styles.header}>
                <Text style={styles.brandText}>ShetMajur</Text>
                <Text style={styles.dateText}>{new Date().toDateString()}</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>

                <StatCard
                    todayExpense={stats.totalExpenses}
                    workerCount={stats.workCount}
                />

                <RecentActivity entries={entries} labourers={labourers} />
            </ScrollView>

            <View style={styles.fabContainer}>
                <BigButton
                    title={t('common.addEntry')}
                    onPress={() => setAddEntryVisible(true)}
                    icon="plus"
                />
            </View>

            <AddEntryModal
                visible={isAddEntryVisible}
                onClose={() => setAddEntryVisible(false)}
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
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.md,
        paddingBottom: SPACING.lg,
        paddingTop: SPACING.sm,
    },
    brandText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    dateText: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
    },
    content: {
        padding: SPACING.md,
        paddingBottom: 100,
    },
    fabContainer: {
        position: 'absolute',
        bottom: SPACING.lg,
        right: SPACING.md,
        left: SPACING.md,
    },
});

export default DashboardScreen;
