import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface DualStatViewProps {
    cottonToday: number; // Kg
    wagesToday: number; // ₹
}

const DualStatView: React.FC<DualStatViewProps> = ({ cottonToday, wagesToday }) => {
    return (
        <View style={styles.container}>
            {/* Cotton Card */}
            <View style={[styles.card, styles.cottonCard]}>
                <View style={styles.iconContainer}>
                    <Icon name="flower-tulip" size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.label}>Cotton Today</Text>
                <Text style={styles.value}>{cottonToday.toLocaleString()} <Text style={styles.unit}>Kg</Text></Text>
            </View>

            {/* Spacer */}
            <View style={{ width: SPACING.md }} />

            {/* Wages Card */}
            <View style={[styles.card, styles.wagesCard]}>
                <View style={[styles.iconContainer, { backgroundColor: '#FEF3C7' }]}>
                    <Icon name="cash-multiple" size={24} color={COLORS.secondary} />
                </View>
                <Text style={styles.label}>Wages Gen.</Text>
                <Text style={[styles.value, { color: COLORS.secondary }]}>₹{wagesToday.toLocaleString()}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: SPACING.lg,
    },
    card: {
        flex: 1,
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.lg,
        padding: SPACING.md,
        elevation: 4, // Android shadow
        shadowColor: COLORS.primary, // iOS shadow
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        alignItems: 'flex-start',
    },
    cottonCard: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.primary,
    },
    wagesCard: {
        borderLeftWidth: 4,
        borderLeftColor: COLORS.secondary,
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: ROUNDNESS.pill,
        backgroundColor: COLORS.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    label: {
        fontSize: 12,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    value: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    unit: {
        fontSize: 14,
        fontWeight: '600',
        color: COLORS.textSecondary,
    },
});

export default DualStatView;
