import React, { useState } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS, SIZES } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import { useLocalPagination } from '../../hooks/useLocalPagination';
import Card from '../../components/ui/Card';
import BigButton from '../../components/ui/BigButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const PaymentScreen = () => {
    const { t } = useTranslation();
    const { labourers, markAsPaid } = useLedgerStore();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedLabourerId, setSelectedLabourerId] = useState<string | null>(null);
    const [amount, setAmount] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    // Filter labourers who have pending amounts or match search
    const filteredLabourers = labourers.filter((l) =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Sort by pending amount descending (highest pending first)
    const sortedLabourers = [...filteredLabourers].sort((a, b) => b.pendingAmount - a.pendingAmount);

    const { data: visibleLabourers, loadMore, hasMore } = useLocalPagination(sortedLabourers, 20);

    const handlePayment = () => {
        if (!selectedLabourerId || !amount) {
            Alert.alert('Error', 'Please enter valid amount');
            return;
        }

        const payAmount = parseFloat(amount);
        if (payAmount <= 0) {
            Alert.alert('Error', 'Amount must be greater than 0');
            return;
        }

        Alert.alert(
            'Confirm Payment',
            `Mark all entries for this labourer as PAID?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Confirm',
                    onPress: () => {
                        markAsPaid(selectedLabourerId, undefined);
                        setModalVisible(false);
                        setAmount('');
                        setSelectedLabourerId(null);
                    }
                }
            ]
        );
    };

    const openPaymentModal = (labourerId: string, pending: number) => {
        if (pending <= 0) {
            Alert.alert('Info', 'No pending amount to pay.');
            return;
        }
        setSelectedLabourerId(labourerId);
        setAmount(pending.toString()); // Default to full amount
        setModalVisible(true);
    };

    const renderItem = ({ item }: any) => (
        <Card style={styles.card}>
            <View style={styles.row}>
                <View style={styles.info}>
                    <Text style={styles.name}>{item.name}</Text>
                    <Text style={styles.subText}>{t('common.total_earnings')}: ₹{item.totalEarnings}</Text>
                </View>
                <View style={styles.amountContainer}>
                    <Text style={styles.label}>{t('common.pending')}</Text>
                    <Text style={[styles.amount, item.pendingAmount > 0 ? { color: COLORS.danger } : { color: COLORS.success }]}>
                        ₹{item.pendingAmount}
                    </Text>
                </View>
            </View>

            <View style={styles.actionRow}>
                {item.pendingAmount > 0 ? (
                    <BigButton
                        title="PAY NOW"
                        onPress={() => openPaymentModal(item.id, item.pendingAmount)}
                        variant="primary"
                        style={styles.payButton}
                        icon="cash-check"
                    />
                ) : (
                    <View style={styles.paidBadge}>
                        <Icon name="check-decagram" size={20} color={COLORS.success} />
                        <Text style={styles.paidText}>FULLY PAID</Text>
                    </View>
                )}
            </View>
        </Card>
    );

    const totalPending = labourers.reduce((sum, l) => sum + l.pendingAmount, 0);

    return (
        <View style={styles.container}>
            {/* Header Summary */}
            <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>Total Pending Application-Wide</Text>
                <Text style={styles.summaryValue}>₹{totalPending}</Text>
            </View>

            <View style={styles.searchContainer}>
                <View style={styles.searchBox}>
                    <Icon name="magnify" size={24} color={COLORS.primary} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search Labourer..."
                        placeholderTextColor={COLORS.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>
            </View>

            <FlatList
                data={visibleLabourers}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
            />

            <Modal
                visible={modalVisible}
                transparent
                animationType="fade"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Record Payment</Text>
                        <Text style={styles.modalSubtitle}>
                            Currently, this will mark ALL pending entries as paid.
                        </Text>

                        <View style={styles.amountDisplay}>
                            <Text style={styles.currencySymbol}>₹</Text>
                            <Text style={styles.amountValue}>{amount}</Text>
                        </View>

                        <View style={styles.modalActions}>
                            <BigButton
                                title="Cancel"
                                onPress={() => setModalVisible(false)}
                                variant="outline"
                                style={{ flex: 1, marginRight: SPACING.md }}
                            />
                            <BigButton
                                title="Confirm Pay"
                                onPress={handlePayment}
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
    summaryCard: {
        backgroundColor: COLORS.secondary,
        padding: SPACING.md,
        alignItems: 'center',
        elevation: 4,
    },
    summaryLabel: {
        color: COLORS.white,
        fontSize: 14,
        opacity: 0.9,
        marginBottom: 4,
    },
    summaryValue: {
        color: COLORS.white,
        fontSize: 32,
        fontWeight: 'bold',
    },
    searchContainer: {
        padding: SPACING.md,
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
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
    },
    card: {
        marginBottom: SPACING.md,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: SPACING.md,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    subText: {
        fontSize: 14,
        color: COLORS.textSecondary,
        marginTop: 4,
    },
    amountContainer: {
        alignItems: 'flex-end',
    },
    label: {
        fontSize: 12,
        color: COLORS.textSecondary,
        textTransform: 'uppercase',
    },
    amount: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    actionRow: {
        marginTop: SPACING.sm,
    },
    payButton: {
        minHeight: 48,
        paddingVertical: 12,
    },
    paidBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: SPACING.sm,
        backgroundColor: '#E8F5E9',
        borderRadius: ROUNDNESS.md,
    },
    paidText: {
        marginLeft: 8,
        color: COLORS.success,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        padding: SPACING.lg,
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.lg,
        padding: SPACING.lg,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
        textAlign: 'center',
    },
    modalSubtitle: {
        textAlign: 'center',
        color: COLORS.textSecondary,
        marginVertical: SPACING.md,
    },
    amountDisplay: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: SPACING.xl,
    },
    currencySymbol: {
        fontSize: 24,
        color: COLORS.text,
        marginRight: 4,
    },
    amountValue: {
        fontSize: 40,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    modalActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
});

export default PaymentScreen;
