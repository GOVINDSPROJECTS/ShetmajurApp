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

interface LogWorkModalProps {
    visible: boolean;
    onClose: () => void;
}

const LogWorkModal: React.FC<LogWorkModalProps> = ({ visible, onClose }) => {
    const { labourers, groups, addEntry } = useLedgerStore();

    // Stage: 0 = Select Labourer, 1 = Enter Weight
    const [stage, setStage] = useState(0);
    const [selectedLabourer, setSelectedLabourer] = useState<Labourer | null>(null);
    const [weight, setWeight] = useState('');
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
        if (!selectedLabourer || !weight) return;

        const numericWeight = parseFloat(weight);
        if (isNaN(numericWeight) || numericWeight <= 0) {
            Alert.alert("Invalid Weight", "Please enter a valid weight");
            return;
        }

        const activeGroup = groups.find(g => g.status === 'RUNNING');

        if (!activeGroup) {
            Alert.alert("No Active Group", "Please create a group first in the 'More' > 'Groups' section.");
            return;
        }

        addEntry({
            groupId: activeGroup.id,
            labourId: selectedLabourer.id,
            date: new Date().toISOString(),
            weight: numericWeight,
            pricePerKg: activeGroup.ratePerKg,
        });

        Alert.alert("Success", `Logged ${numericWeight} Kg for ${selectedLabourer.name}`);
        setWeight('');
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
                                <Text style={styles.title}>Log Work</Text>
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
                                <Text style={styles.title}>Enter Weight</Text>
                                <View style={{ width: 24 }} />
                            </View>

                            <View style={styles.centerContent}>
                                <View style={styles.amountContainer}>
                                    <TextInput
                                        style={styles.amountInput}
                                        value={weight}
                                        onChangeText={setWeight}
                                        keyboardType="numeric"
                                        placeholder="0"
                                        placeholderTextColor={COLORS.border}
                                        autoFocus
                                    />
                                    <Text style={styles.unitSymbol}>Kg</Text>
                                </View>

                                <Text style={styles.selectedName}>For: {selectedLabourer?.name}</Text>
                            </View>

                            <BigButton
                                title="SAVE RECORD"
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
        color: COLORS.primary, // Green for Cotton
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
    unitSymbol: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.textSecondary,
        marginLeft: 8,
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

export default LogWorkModal;
