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
import { COLORS, SPACING, ROUNDNESS, SIZES } from '../../constants/theme';
import BigButton from '../ui/BigButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useLedgerStore } from '../../store/ledgerStore';
import { Labourer } from '../../types';

interface AddEntryModalProps {
    visible: boolean;
    onClose: () => void;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ visible, onClose }) => {
    const { labourers, groups } = useLedgerStore();

    // Stage: 0 = Select Labourer, 1 = Enter Details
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

        // Mock save for UI demonstration
        // Actual implementation requires store update to handle direct payments
        Alert.alert("Success", `Payment recorded for ${selectedLabourer.name}`);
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
                                <Text style={styles.title}>Select Labourer</Text>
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
                            </View>

                            <BigButton
                                title="SAVE PAYMENT"
                                onPress={handleSave}
                                style={styles.saveButton}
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
        color: COLORS.text,
    },
    searchInput: {
        backgroundColor: COLORS.background,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.lg,
        fontSize: 16,
        marginBottom: SPACING.md,
        color: COLORS.text,
    },
    list: {
        flex: 1,
    },
    labourerItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: SPACING.md,
    },
    avatarText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
    labourerName: {
        fontSize: 18,
        color: COLORS.text,
        fontWeight: '500',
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
        color: COLORS.text,
        marginRight: 8,
    },
    amountInput: {
        fontSize: 60,
        fontWeight: 'bold',
        color: COLORS.primary,
        minWidth: 100,
        textAlign: 'center',
        padding: 0,
    },
    selectedName: {
        textAlign: 'center',
        fontSize: 18,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xl,
    },
    saveButton: {
        width: '100%',
    },
});

export default AddEntryModal;
