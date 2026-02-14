import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TextInput,
    ScrollView,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS, SIZES } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import { useLocalPagination } from '../../hooks/useLocalPagination';
import Card from '../../components/ui/Card';
import BigButton from '../../components/ui/BigButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { LabourSource } from '../../types';

const GroupsScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const { groups, addGroup } = useLedgerStore();
    const [modalVisible, setModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [rate, setRate] = useState('');
    const [transport, setTransport] = useState('');
    const [source, setSource] = useState<LabourSource>('LOCAL');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredGroups = groups.filter((g) =>
        g.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const { data: visibleGroups, loadMore, hasMore } = useLocalPagination(filteredGroups, 20);

    const handleCreateGroup = () => {
        if (!name || !rate) {
            Alert.alert('Error', 'Please fill name and rate');
            return;
        }

        const id = addGroup({
            name,
            ratePerKg: parseFloat(rate),
            transportChargePerDay: parseFloat(transport) || 0,
            source,
            labourerIds: [],
        });

        setModalVisible(false);
        setName('');
        setRate('');
        setTransport('');
        navigation.navigate('GroupDetails', { groupId: id });
    };

    const renderItem = ({ item }: any) => (
        <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('GroupDetails', { groupId: item.id })}
        >
            <Card style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconBox}>
                        <Icon name="account-group" size={24} color={COLORS.primary} />
                    </View>
                    <View style={styles.headerText}>
                        <Text style={styles.name}>{item.name}</Text>
                        <Text style={styles.sourceText}>{item.source === 'LOCAL' ? 'Local Group' : 'Outside Group'}</Text>
                    </View>
                    <View style={[styles.badge, item.status === 'COMPLETED' ? styles.bgPaid : styles.bgRunning]}>
                        <Text style={[styles.badgeText, item.status === 'COMPLETED' ? styles.textPaid : styles.textRunning]}>
                            {item.status}
                        </Text>
                    </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>{t('common.rate')}</Text>
                        <Text style={styles.statValue}>₹{item.ratePerKg}</Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Total Cotton</Text>
                        <Text style={styles.statValue}>{item.totalCotton} kg</Text>
                    </View>
                </View>
            </Card>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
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

            <FlatList
                data={visibleGroups}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={hasMore ? <ActivityIndicator color={COLORS.primary} /> : null}
                ListEmptyComponent={
                    <View style={styles.emptyState}>
                        <Icon name="format-list-bulleted" size={64} color={COLORS.border} />
                        <Text style={styles.emptyText}>No groups found</Text>
                        <Text style={styles.emptySubText}>Create a group to start adding work</Text>
                    </View>
                }
            />

            {/* Floating Action Button for Add */}
            <View style={styles.fabContainer}>
                <BigButton
                    title="+ New Group"
                    icon="plus-circle-outline"
                    onPress={() => setModalVisible(true)}
                    style={styles.fab}
                />
            </View>

            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Create New Group</Text>

                        <ScrollView>
                            <Text style={styles.label}>Group Name</Text>
                            <TextInput
                                style={styles.input}
                                value={name}
                                onChangeText={setName}
                                placeholder="e.g. Morning Batch"
                                placeholderTextColor={COLORS.textSecondary}
                            />

                            <View style={styles.rowInputs}>
                                <View style={{ flex: 1, marginRight: SPACING.sm }}>
                                    <Text style={styles.label}>Rate (₹/KG)</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={rate}
                                        onChangeText={setRate}
                                        keyboardType="numeric"
                                        placeholder="10"
                                        placeholderTextColor={COLORS.textSecondary}
                                    />
                                </View>
                                <View style={{ flex: 1, marginLeft: SPACING.sm }}>
                                    <Text style={styles.label}>Transport (₹)</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={transport}
                                        onChangeText={setTransport}
                                        keyboardType="numeric"
                                        placeholder="100"
                                        placeholderTextColor={COLORS.textSecondary}
                                    />
                                </View>
                            </View>

                            <Text style={styles.label}>Labour Source</Text>
                            <View style={styles.sourceContainer}>
                                <TouchableOpacity
                                    style={[styles.sourceButton, source === 'LOCAL' && styles.sourceButtonActive]}
                                    onPress={() => setSource('LOCAL')}
                                >
                                    <Text style={[styles.sourceButtonText, source === 'LOCAL' && styles.sourceButtonTextActive]}>Local</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.sourceButton, source === 'OUTSIDE' && styles.sourceButtonActive]}
                                    onPress={() => setSource('OUTSIDE')}
                                >
                                    <Text style={[styles.sourceButtonText, source === 'OUTSIDE' && styles.sourceButtonTextActive]}>Outside</Text>
                                </TouchableOpacity>
                            </View>
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <BigButton
                                title="Cancel"
                                onPress={() => setModalVisible(false)}
                                variant="outline"
                                style={{ flex: 1, marginRight: SPACING.md }}
                            />
                            <BigButton
                                title="Create"
                                onPress={handleCreateGroup}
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
        paddingBottom: 100,
    },
    card: {
        padding: SPACING.md,
        marginBottom: SPACING.md,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconBox: {
        width: 40,
        height: 40,
        borderRadius: ROUNDNESS.md,
        backgroundColor: COLORS.surfaceAlt,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: SPACING.md,
    },
    headerText: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    sourceText: {
        fontSize: 12,
        color: COLORS.textSecondary,
    },
    badge: {
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: ROUNDNESS.sm,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    bgRunning: { backgroundColor: '#E3F2FD' },
    bgPaid: { backgroundColor: '#E8F5E9' },
    textRunning: { color: '#1565C0', fontWeight: 'bold', fontSize: 10 },
    textPaid: { color: '#2E7D32', fontWeight: 'bold', fontSize: 10 },
    divider: {
        height: 1,
        backgroundColor: COLORS.border,
        opacity: 0.2,
        marginVertical: SPACING.md,
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statItem: {
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
    },
    statValue: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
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
        maxHeight: '90%',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.lg,
    },
    label: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginBottom: SPACING.xs,
        marginTop: SPACING.sm,
    },
    input: {
        backgroundColor: COLORS.background,
        borderRadius: ROUNDNESS.md,
        padding: SPACING.md,
        color: COLORS.text,
        borderWidth: 1,
        borderColor: COLORS.border,
        fontSize: 16,
    },
    rowInputs: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    sourceContainer: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginTop: SPACING.sm,
        marginBottom: SPACING.xl,
    },
    sourceButton: {
        flex: 1,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        alignItems: 'center',
    },
    sourceButtonActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    sourceButtonText: {
        color: COLORS.text,
        fontWeight: 'bold',
        fontSize: 16,
    },
    sourceButtonTextActive: {
        color: COLORS.white,
    },
    modalActions: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginBottom: SPACING.md,
    },
});

export default GroupsScreen;
