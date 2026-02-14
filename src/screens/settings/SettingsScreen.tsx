import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import Card from '../../components/ui/Card';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useLedgerStore } from '../../store/ledgerStore';
import { syncService } from '../../api/syncService';

const SettingsScreen = ({ navigation }: any) => {
    const { t, i18n } = useTranslation();
    const { seedDummyData, lastSyncedAt } = useLedgerStore();

    const changeLanguage = (lang: string) => {
        i18n.changeLanguage(lang);
    };

    const handleSyncHelper = async () => {
        try {
            await syncService.performSync();
            Alert.alert(t('common.success'), 'Sync completed successfully');
        } catch (error) {
            Alert.alert('Error', 'Sync failed. Check connection.');
        }
    };

    const handleSeedData = () => {
        Alert.alert(
            'Confirm',
            'This will add dummy data. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Add Dummy Data',
                    onPress: () => {
                        seedDummyData();
                        Alert.alert('Success', 'Dummy data added');
                    },
                },
            ]
        );
    };

    const renderSettingItem = (
        icon: string,
        title: string,
        subtitle: string | null,
        onPress: () => void,
        color: string = COLORS.text
    ) => (
        <TouchableOpacity activeOpacity={0.7} onPress={onPress}>
            <Card style={styles.card}>
                <View style={styles.row}>
                    <View style={[styles.iconContainer, { backgroundColor: color === COLORS.danger ? '#FFEBEE' : COLORS.background }]}>
                        <Icon name={icon} size={28} color={color} />
                    </View>
                    <View style={styles.textContainer}>
                        <Text style={[styles.itemTitle, { color }]}>{title}</Text>
                        {subtitle && <Text style={styles.itemSubtitle}>{subtitle}</Text>}
                    </View>
                    <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.sectionTitle}>{t('settings.language_title')}</Text>

            <View style={styles.languageRow}>
                <TouchableOpacity
                    style={[styles.langButton, i18n.language === 'en' && styles.langButtonActive]}
                    onPress={() => changeLanguage('en')}
                >
                    <Text style={[styles.langText, i18n.language === 'en' && styles.langTextActive]}>English</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.langButton, i18n.language === 'mr' && styles.langButtonActive]}
                    onPress={() => changeLanguage('mr')}
                >
                    <Text style={[styles.langText, i18n.language === 'mr' && styles.langTextActive]}>मराठी</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.langButton, i18n.language === 'hi' && styles.langButtonActive]}
                    onPress={() => changeLanguage('hi')}
                >
                    <Text style={[styles.langText, i18n.language === 'hi' && styles.langTextActive]}>हिंदी</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Data & Sync</Text>
            {renderSettingItem(
                'cloud-sync',
                'Sync Now',
                lastSyncedAt ? `Last synced: ${new Date(lastSyncedAt).toLocaleString()}` : 'Never synced',
                handleSyncHelper,
                COLORS.primary
            )}

            <Text style={styles.sectionTitle}>Developer Options</Text>
            {renderSettingItem(
                'database-import',
                'Load Demo Data',
                'Populate app with test labourers',
                handleSeedData
            )}

            {renderSettingItem(
                'delete',
                'Clear All Data',
                'Delete all local data (Caution!)',
                () => Alert.alert('Coming Soon', 'Feature not implemented yet'),
                COLORS.danger
            )}

            <View style={styles.footer}>
                <Text style={styles.version}>App Version 1.0.0</Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: SPACING.md,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.md,
        marginTop: SPACING.sm,
    },
    languageRow: {
        flexDirection: 'row',
        marginBottom: SPACING.lg,
        gap: SPACING.md,
    },
    langButton: {
        flex: 1,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
        elevation: 1,
    },
    langButtonActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    langText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    langTextActive: {
        color: COLORS.white,
    },
    card: {
        marginBottom: SPACING.sm,
        paddingVertical: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: ROUNDNESS.pill,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    textContainer: {
        flex: 1,
    },
    itemTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    itemSubtitle: {
        fontSize: 14,
        color: COLORS.textSecondary,
    },
    footer: {
        marginTop: SPACING.xxl,
        alignItems: 'center',
        marginBottom: SPACING.xxl,
    },
    version: {
        color: COLORS.textSecondary,
    },
});

export default SettingsScreen;
