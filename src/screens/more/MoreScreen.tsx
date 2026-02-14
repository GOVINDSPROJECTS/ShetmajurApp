import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS, SPACING } from '../../constants/theme';
import BigButton from '../../components/ui/BigButton';
import { useTranslation } from 'react-i18next';

const MoreScreen = ({ navigation }: any) => {
    const { t } = useTranslation();

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <Text style={styles.header}>More Options</Text>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Management</Text>
                <BigButton
                    title="Manage Labourers"
                    icon="account-group"
                    onPress={() => navigation.navigate('LabourersStack')}
                    style={styles.button}
                    variant="secondary"
                />
                <BigButton
                    title="Manage Groups"
                    icon="briefcase-account"
                    onPress={() => navigation.navigate('GroupsStack')}
                    style={styles.button}
                    variant="secondary"
                />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>App</Text>
                <BigButton
                    title={t('common.settings')}
                    icon="cog"
                    onPress={() => navigation.navigate('Settings')}
                    style={styles.button}
                    variant="outline"
                />
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    content: {
        padding: SPACING.md,
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.xl,
    },
    section: {
        marginBottom: SPACING.xl,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: COLORS.textSecondary,
        marginBottom: SPACING.md,
        marginLeft: SPACING.xs,
    },
    button: {
        marginBottom: SPACING.md,
    },
});

export default MoreScreen;
