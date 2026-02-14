import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface AccessGridProps {
    navigation: any;
}

const AccessGrid: React.FC<AccessGridProps> = ({ navigation }) => {

    const items = [
        {
            id: 'labourers',
            label: 'Labourers',
            icon: 'account-group',
            nav: 'LabourersStack',
            color: COLORS.primary
        },
        {
            id: 'groups',
            label: 'Groups',
            icon: 'briefcase-account',
            nav: 'GroupsStack',
            color: COLORS.secondary
        },
        {
            id: 'records',
            label: 'History',
            icon: 'history',
            nav: 'Records',
            color: '#6366F1' // Indigo
        },
        {
            id: 'settings',
            label: 'Settings',
            icon: 'cog',
            nav: 'Settings',
            color: '#8B5CF6' // Violet
        },
    ];

    return (
        <View style={styles.grid}>
            {items.map((item) => (
                <TouchableOpacity
                    key={item.id}
                    style={styles.card}
                    onPress={() => navigation.navigate(item.nav)}
                    activeOpacity={0.8}
                >
                    <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
                        <Icon name={item.icon} size={32} color={item.color} />
                    </View>
                    <Text style={styles.label}>{item.label}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        marginBottom: SPACING.lg,
        gap: SPACING.md,
    },
    card: {
        width: '47%', // Slightly less than 50% to account for gap
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.lg,
        padding: SPACING.md,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        aspectRatio: 1, // Square cards
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: SPACING.sm,
    },
    label: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        textAlign: 'center',
    },
});

export default AccessGrid;
