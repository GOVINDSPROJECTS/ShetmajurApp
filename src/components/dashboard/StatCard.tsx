import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface StatCardProps {
    todayTotal: number;
    monthTotal: number;
}

const StatCard: React.FC<StatCardProps> = ({ todayTotal, monthTotal }) => {
    return (
        <View style={styles.container}>
            <View style={styles.topSection}>
                <Text style={styles.label}>TODAY'S EXPENSE</Text>
                <Text style={styles.bigAmount}>₹{todayTotal.toLocaleString()}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.bottomSection}>
                <View style={styles.row}>
                    <Icon name="calendar-month" size={20} color={COLORS.surfaceAlt} />
                    <Text style={styles.bottomLabel}>This Month:</Text>
                    <Text style={styles.bottomValue}>₹{monthTotal.toLocaleString()}</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.primary,
        borderRadius: ROUNDNESS.lg,
        padding: SPACING.lg,
        elevation: 6,
        marginBottom: SPACING.lg,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    topSection: {
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    label: {
        color: 'rgba(255, 255, 255, 0.8)',
        fontSize: 14,
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    bigAmount: {
        color: COLORS.white,
        fontSize: 48,
        fontWeight: 'bold',
        textShadowColor: 'rgba(0, 0, 0, 0.2)',
        textShadowOffset: { width: 0, height: 2 },
        textShadowRadius: 4,
    },
    divider: {
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        marginBottom: SPACING.md,
    },
    bottomSection: {
        flexDirection: 'row',
        justifyContent: 'center',
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    bottomLabel: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 16,
        marginLeft: 6,
        marginRight: 6,
    },
    bottomValue: {
        color: COLORS.accent,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default StatCard;
