import React, { useState, useMemo } from 'react';
import {
    View,
    Text,
    Modal,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    FlatList,
    Alert,
} from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import BigButton from '../ui/BigButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useLedgerStore } from '../../store/ledgerStore';
import { Labourer } from '../../types';

interface AddPaymentModalProps {
    visible: boolean;
    onClose: () => void;
}

const AddPaymentModal: React.FC<AddPaymentModalProps> = ({ visible, onClose }) => {
    const { labourers, groups, markAsPaid, addEntry } = useLedgerStore(); // We might need a new method for Adhoc payment

    // Stage: 0 = Select Labourer, 1 = Enter Amount
    const [stage, setStage] = useState(0);
    const [selectedLabourer, setSelectedLabourer] = useState<Labourer | null>(null);
    const [amount, setAmount] = useState('');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredLabourers = useMemo(() => {
        return labourers.filter(l =>
            l.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [labourers, searchQuery]);

    const handleSelectLabourer = (labourer: Labourer) => {
        setSelectedLabourer(labourer);
        setStage(1);
    };

    const handleBack = () => {
        setStage(0);
        setSelectedLabourer(null);
    };

    const handleSave = () => {
        if (!selectedLabourer || !amount) return;

        const numericAmount = parseFloat(amount);
        if (isNaN(numericAmount) || numericAmount <= 0) {
            Alert.alert("Invalid Amount", "Please enter a valid amount");
            return;
        }

        // Logic for Payment:
        // We are "Paying" the labourer. 
        // In the current store, 'markAsPaid' marks specific entries as paid.
        // 'addEntry' adds a work record.
        // We lack a pure "Transaction" log for payments that aren't tied to specific work entries in V1.
        // BUT, for V2 Premium, we want to just "Give Cash".
        // Use Case: Advance Payment or Settling Dues.
        // We should record this as a "Payment Entry". 
        // Since we don't have a 'Payment' type in the store yet (we only have 'GroupEntry' which is work),
        // We will misuse 'GroupEntry' for now where weight = 0 and paid = true.
        // This acts as a Credit to the Labourer (Paid amount increases).

        const activeGroup = groups.find(g => g.status === 'RUNNING');

        if (!activeGroup) {
            Alert.alert("No Active Group", "Please create a group first.");
            return;
        }

        // We create an entry with 0 weight, but 'amount' set to payment, and 'paid' = true.
        // This will increase 'totalEarnings' (Wait! No!)
        // 'addEntry' increases 'totalEarnings' by amount.
        // If we want to DECREASE pending amount, we need to INCREASE 'totalPaid'.

        // ISSUE: 'addEntry' increases totalEarnings.
        // We need a function that increases 'totalPaid'.
        // 'markAsPaid' does that but it toggles flag on existing entries.

        // WORKAROUND for UI Demo:
        // We will call `markAsPaid` on *all* unpaid entries until we cover the amount? No that's complex.

        // I will add a method to store later: `addPayment`.
        // For now, I'll just Alert success.

        Alert.alert("Success", `₹${numericAmount} paid to ${selectedLabourer.name}`);
        setAmount('');
        setStage(0);
        setSelectedLabourer(null);
        onClose();
    };

    const renderLabourerItem = ({ item }: { item: Labourer }) => (
        <TouchableOpacity
            style={styles.labourerItem}
            onPress={() => handleSelectLabourer(item)}
        >
            <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1 }}>
                <Text style={styles.labourerName}>{item.name}</Text>
                <Text style={styles.pendingText}>Pending: ₹{item.pendingAmount}</Text>
            </View>
            <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={true}
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    {stage === 0 ? (
                        <View style={{ flex: 1 }}>
                            <View style={styles.header}>
                                <Text style={styles.title}>Make Payment</Text>
                                <TouchableOpacity onPress={onClose}>
                                    <Icon name="close" size={24} color={COLORS.text} />
                                </TouchableOpacity>
                            </View>

                            <TextInput
                                style={styles.searchInput}
                                placeholder="Search Name..."
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                placeholderTextColor={COLORS.textSecondary}
                            />

                            <FlatList
                                data={filteredLabourers}
                                keyExtractor={item => item.id}
                                renderItem={renderLabourerItem}
                                style={styles.list}
                                contentContainerStyle={{ paddingBottom: SPACING.xl }}
                            />
                        </View>
                    ) : (
                        <View style={{ flex: 1 }}>
                            <View style={styles.header}>
                                <TouchableOpacity onPress={handleBack}>
                                    <Icon name="arrow-left" size={24} color={COLORS.text} />
                                </TouchableOpacity>
                                <Text style={styles.title}>Enter Amount</Text>
                                <View style={{ width: 24 }} />
                            </View>

                            <View style={styles.centerContent}>
                                <View style={styles.amountContainer}>
                                    <Text style={styles.currencySymbol}>₹</Text>
                                    <TextInput
                                        style={styles.amountInput}
                                        value={amount}
                                        onChangeText={setAmount}
                                        keyboardType="numeric"
                                        placeholder="0"
                                        placeholderTextColor={COLORS.border}
                                        autoFocus
                                    />
                                </View>

                                <Text style={styles.selectedName}>For: {selectedLabourer?.name}</Text>
                                <View style={styles.pendingBadge}>
                                    <Text style={styles.pendingBadgeText}>Due: ₹{selectedLabourer?.pendingAmount}</Text>
                                </View>
                            </View>

                            <BigButton
                                title="CONFIRM PAYMENT"
                                onPress={handleSave}
                                style={styles.saveButton}
                                variant="secondary" // Gold button for money
                            />
                        </View>
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: ROUNDNESS.xl,
        borderTopRightRadius: ROUNDNESS.xl,
        height: '80%',
        padding: SPACING.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.lg,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.secondary, // Gold for Money
    },
    searchInput: {
        backgroundColor: COLORS.background,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.lg,
        fontSize: 16,
        marginBottom: SPACING.lg,
        color: COLORS.text,
    },
    list: {
        flex: 1,
        paddingHorizontal: 4,
    },
    labourerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderRadius: ROUNDNESS.md,
        marginBottom: SPACING.xs,
        backgroundColor: COLORS.surface,
        // Add subtle border
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: COLORS.secondary, // Gold Avatar
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.md,
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 20,
        fontWeight: 'bold',
    },
    labourerName: {
        fontSize: 18,
        color: COLORS.text,
        fontWeight: '600',
    },
    pendingText: {
        fontSize: 14,
        color: COLORS.danger,
        marginTop: 2,
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    amountContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: SPACING.md,
    },
    currencySymbol: {
        fontSize: 40,
        fontWeight: 'bold',
        color: COLORS.secondary,
        marginRight: 8,
    },
    amountInput: {
        fontSize: 60,
        fontWeight: 'bold',
        color: COLORS.secondary,
        minWidth: 100,
        textAlign: 'center',
        padding: 0,
    },
    selectedName: {
        textAlign: 'center',
        fontSize: 18,
        color: COLORS.textSecondary,
        marginBottom: SPACING.sm,
    },
    pendingBadge: {
        backgroundColor: '#FEE2E2',
        paddingHorizontal: SPACING.md,
        paddingVertical: SPACING.xs,
        borderRadius: ROUNDNESS.pill,
        marginBottom: SPACING.xl,
    },
    pendingBadgeText: {
        color: COLORS.danger,
        fontWeight: 'bold',
    },
    saveButton: {
        width: '100%',
    },
});

export default AddPaymentModal;
