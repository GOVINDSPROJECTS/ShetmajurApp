import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';

interface FilterBarProps {
    currentFilter: string;
    onFilterChange: (filter: string) => void;
}

const filters = [
    { id: 'ALL', label: 'All Time' },
    { id: 'THIS_MONTH', label: 'This Month' },
    { id: 'LAST_MONTH', label: 'Last Month' },
    { id: 'TODAY', label: 'Today' },
];

const FilterBar: React.FC<FilterBarProps> = ({ currentFilter, onFilterChange }) => {
    return (
        <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.container}
        >
            {filters.map((filter) => (
                <TouchableOpacity
                    key={filter.id}
                    style={[
                        styles.pill,
                        currentFilter === filter.id && styles.activePill
                    ]}
                    onPress={() => onFilterChange(filter.id)}
                >
                    <Text style={[
                        styles.label,
                        currentFilter === filter.id && styles.activeLabel
                    ]}>
                        {filter.label}
                    </Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: SPACING.md,
        paddingBottom: SPACING.md,
        gap: SPACING.sm,
    },
    pill: {
        paddingHorizontal: SPACING.md,
        paddingVertical: 8,
        borderRadius: ROUNDNESS.pill,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        marginRight: SPACING.xs,
    },
    activePill: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    label: {
        fontSize: 14,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
    },
    activeLabel: {
        color: COLORS.white,
    },
});

export default FilterBar;
