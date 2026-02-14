import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import { GroupEntry, Labourer } from '../../types';
import { format, parseISO } from 'date-fns';
import Card from '../ui/Card';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface RecentActivityProps {
    entries: GroupEntry[];
    labourers: Labourer[];
}

const RecentActivity: React.FC<RecentActivityProps> = ({ entries, labourers }) => {
    // Get last 5 entries, sorted by date desc
    const recentEntries = [...entries]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5);

    const getLabourerName = (id: string) => {
        const labourer = labourers.find((l) => l.id === id);
        return labourer ? labourer.name : 'Unknown';
    };

    const renderItem = ({ item }: { item: GroupEntry }) => {
        const isPayment = item.weight === 0; // Assumption for V1 Logic

        return (
            <Card style={styles.card}>
                <View style={styles.row}>
                    {/* Icon Box */}
                    <View style={[
                        styles.iconBox,
                        isPayment ? styles.iconPayment : styles.iconWork
                    ]}>
                        <Icon
                            name={isPayment ? "cash" : "flower-tulip"}
                            size={20}
                            color={isPayment ? COLORS.secondary : COLORS.primary}
                        />
                    </View>

                    {/* Details */}
                    <View style={styles.details}>
                        <Text style={styles.name}>{getLabourerName(item.labourId)}</Text>
                        <Text style={styles.date}>{format(parseISO(item.date), 'dd MMM, hh:mm a')}</Text>
                    </View>

                    {/* Amount / Weight */}
                    <View style={styles.amountContainer}>
                        {isPayment ? (
                            <Text style={styles.amountPayment}>- ₹{item.amount}</Text>
                        ) : (
                            <>
                                <Text style={styles.weight}>{item.weight} Kg</Text>
                                <Text style={styles.amountWork}>+ ₹{item.amount}</Text>
                            </>
                        )}
                    </View>
                </View>
            </Card>
        );
    };

    if (recentEntries.length === 0) {
        return (
            <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No recent activity</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Recent Activity</Text>
            {recentEntries.map((item) => (
                <View key={item.id} style={{ marginBottom: SPACING.sm }}>
                    {renderItem({ item })}
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginTop: SPACING.xl,
        marginBottom: SPACING.xxl,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.md,
        marginLeft: SPACING.xs,
    },
    card: {
        padding: SPACING.sm,
        paddingHorizontal: SPACING.md,
        elevation: 1,
        borderRadius: ROUNDNESS.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    iconWork: {
        backgroundColor: COLORS.surfaceAlt,
    },
    iconPayment: {
        backgroundColor: '#FFFBEB', // Light Amber
    },
    details: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    date: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    weight: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    amountWork: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    amountPayment: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.danger,
    },
    emptyContainer: {
        padding: SPACING.lg,
        alignItems: 'center',
        marginTop: SPACING.lg,
    },
    emptyText: {
        color: COLORS.textSecondary,
        fontStyle: 'italic',
    },
});

export default RecentActivity;
