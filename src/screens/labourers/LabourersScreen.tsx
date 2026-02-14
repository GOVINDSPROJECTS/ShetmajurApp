import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TextInput,
    ActivityIndicator,
    Modal,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS, SIZES } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import { useLocalPagination } from '../../hooks/useLocalPagination';
import Card from '../../components/ui/Card';
import BigButton from '../../components/ui/BigButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { TouchableOpacity } from 'react-native';

const LabourersScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const { labourers, addLabourer } = useLedgerStore();
    const [searchQuery, setSearchQuery] = useState('');
    const [isAdding, setIsAdding] = useState(false);
    const [newName, setNewName] = useState('');

    const filteredLabourers = labourers.filter((l) =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const { data: visibleLabourers, loadMore, hasMore } = useLocalPagination(filteredLabourers, 20);

    const handleAdd = () => {
        if (!newName.trim()) return;
        addLabourer(newName.trim());
        setNewName('');
        setIsAdding(false);
    };

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('LabourDetails', { labourId: item.id })}
        >
            <Card style={styles.card}>
                <View style={styles.row}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.infoContainer}>
                        <Text style={styles.name}>{item.name}</Text>
                        <View style={styles.statRow}>
                            <Icon name="cash-multiple" size={16} color={COLORS.textSecondary} />
                            <Text style={styles.statText}>₹{item.totalEarnings}</Text>
                        </View>
                    </View>
                    <View style={styles.statusContainer}>
                        {item.pendingAmount > 0 ? (
                            <View style={[styles.badge, { backgroundColor: COLORS.surfaceAlt }]}>
                                <Text style={[styles.badgeText, { color: COLORS.danger }]}>
                                    {t('common.pending')}
                                </Text>
                                <Text style={[styles.amountText, { color: COLORS.danger }]}>
                                    ₹{item.pendingAmount}
                                </Text>
                            </View>
                        ) : (
                            <Icon name="check-circle" size={28} color={COLORS.success} />
                        )}
                    </View>
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header / Search */}
            <View style={styles.header}>
                <View style={styles.searchBox}>
                    <Icon name="magnify" size={24} color={COLORS.primary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder={t('home.search_placeholder')}
                        placeholderTextColor={COLORS.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            {/* List */}
            <FlatList
                data={visibleLabourers}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={hasMore ? <ActivityIndicator color={COLORS.primary} /> : null}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Icon name="account-group-outline" size={64} color={COLORS.border} />
                        <Text style={styles.emptyText}>{t('home.no_labourers') || 'No labourers found'}</Text>
                        <Text style={styles.emptySubText}>Add a new labourer to get started</Text>
                    </View>
                }
            />

            {/* Floating Action Button for Add */}
            <View style={styles.fabContainer}>
                <BigButton
                    title={t('home.add_labourer')}
                    icon="account-plus"
                    onPress={() => setIsAdding(true)}
                    style={styles.fab}
                />
            </View>

            {/* Add Modal */}
            <Modal
                visible={isAdding}
                transparent
                animationType="slide"
                onRequestClose={() => setIsAdding(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>{t('home.add_labourer')}</Text>
                        <TextInput
                            style={styles.modalInput}
                            placeholder={t('labour.name')}
                            value={newName}
                            onChangeText={setNewName}
                            autoFocus
                        />
                        <View style={styles.modalActions}>
                            <BigButton
                                title={t('common.cancel')}
                                onPress={() => setIsAdding(false)}
                                variant="outline"
                                style={{ flex: 1, marginRight: SPACING.md }}
                            />
                            <BigButton
                                title={t('common.save')}
                                onPress={handleAdd}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        padding: SPACING.md,
        backgroundColor: COLORS.surface,
        elevation: 4,
        zIndex: 1,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.background,
        borderRadius: ROUNDNESS.lg,
        paddingHorizontal: SPACING.md,
        height: 50,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    searchInput: {
        flex: 1,
        marginLeft: SPACING.sm,
        fontSize: 16,
        color: COLORS.text,
    },
    list: {
        padding: SPACING.md,
        paddingBottom: 100, // Space for FAB
    },
    card: {
        marginBottom: SPACING.md,
        padding: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: ROUNDNESS.pill,
        backgroundColor: COLORS.primaryLight,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 24,
        fontWeight: 'bold',
    },
    infoContainer: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: SPACING.xs,
    },
    statRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statText: {
        marginLeft: 4,
        color: COLORS.textSecondary,
        fontWeight: '500',
    },
    statusContainer: {
        alignItems: 'flex-end',
    },
    badge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: ROUNDNESS.md,
        alignItems: 'flex-end',
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    amountText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    fabContainer: {
        position: 'absolute',
        bottom: SPACING.lg,
        left: SPACING.lg,
        right: SPACING.lg,
    },
    fab: {
        borderRadius: ROUNDNESS.xl,
        elevation: 6,
    },
    emptyState: {
        alignItems: 'center',
        marginTop: SPACING.xxl,
        opacity: 0.6,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginTop: SPACING.md,
    },
    emptySubText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: SPACING.sm,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: ROUNDNESS.xl,
        borderTopRightRadius: ROUNDNESS.xl,
        padding: SPACING.lg,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.lg,
    },
    modalInput: {
        borderWidth: 1,
        borderColor: COLORS.border,
        borderRadius: ROUNDNESS.md,
        padding: SPACING.md,
        fontSize: 18,
        marginBottom: SPACING.xl,
        color: COLORS.text,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
});

export default LabourersScreen;
