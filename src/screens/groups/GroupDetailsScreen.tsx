import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    Modal,
    TextInput,
    Alert,
    ScrollView,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import { useLedgerStore } from '../../store/ledgerStore';
import { ReportService } from '../../services/reportService';

const GroupDetailsScreen = ({ route, navigation }: any) => {
    const { groupId } = route.params;
    const { t } = useTranslation();
    const { groups, labourers, entries, addLabourer, addLabourersToGroup, removeLabourerFromGroup, addEntry, deleteGroup } = useLedgerStore();

    const group = groups.find((g) => g.id === groupId);
    const [addLabourerModal, setAddLabourerModal] = useState(false);
    const [dailyEntryModal, setDailyEntryModal] = useState(false);

    const handleExport = () => {
        const groupEntries = entries.filter(e => e.groupId === groupId);
        Alert.alert(
            t('groups.export'),
            t('common.confirm'), // Or just a generic 'Choose format:'
            [
                { text: t('common.cancel'), style: 'cancel' },
                { text: t('common.csv'), onPress: () => ReportService.generateGroupCSV(group!, groupEntries, labourers) },
                { text: t('common.pdf'), onPress: () => ReportService.generateGroupPDF(group!, groupEntries, labourers) },
            ]
        );
    };

    const handleDeleteGroup = () => {
        Alert.alert(
            'Delete Group',
            'Are you sure you want to delete this group and all its work records? This cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        deleteGroup(groupId);
                        navigation.goBack();
                    }
                },
            ]
        );
    };

    // For Assignment
    const [selectedLabourerIds, setSelectedLabourerIds] = useState<string[]>([]);
    const [newLabourerName, setNewLabourerName] = useState('');

    // For Daily Entry
    const [entryDate, setEntryDate] = useState(new Date().toISOString().split('T')[0]);
    const [weights, setWeights] = useState<Record<string, string>>({});

    if (!group) return null;

    const groupLabourers = labourers.filter((l) => (group.labourerIds || []).includes(l.id));
    const availableLabourers = labourers.filter((l) => !(group.labourerIds || []).includes(l.id));

    const toggleLabourerSelection = (id: string) => {
        setSelectedLabourerIds(prev =>
            prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
        );
    };

    const handleQuickAddLabourer = () => {
        if (!newLabourerName.trim()) return;
        const newId = addLabourer(newLabourerName.trim());
        setSelectedLabourerIds(prev => [...prev, newId]);
        setNewLabourerName('');
    };

    const handleConfirmAssignment = () => {
        if (selectedLabourerIds.length === 0) {
            Alert.alert('Error', 'Please select or create at least one labourer');
            return;
        }
        addLabourersToGroup(groupId, selectedLabourerIds);
        setAddLabourerModal(false);
        setSelectedLabourerIds([]);
    };

    const handleSaveDailyEntry = () => {
        const entriesToSave = Object.entries(weights).filter(([_, w]) => parseFloat(w) > 0);

        if (entriesToSave.length === 0) {
            Alert.alert('Error', 'Please enter weights for at least one labourer');
            return;
        }

        entriesToSave.forEach(([labourId, weight]) => {
            addEntry({
                groupId,
                labourId,
                date: entryDate,
                weight: parseFloat(weight),
            });
        });

        Alert.alert('Success', 'Daily entries saved!');
        setWeights({});
        setDailyEntryModal(false);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.title}>{group.name}</Text>
                    <Text style={styles.subtitle}>₹{group.ratePerKg}/{t('common.kg')} • {group.source}</Text>
                </View>
                <View style={styles.headerActions}>
                    <TouchableOpacity onPress={handleExport} style={styles.exportHeaderButton}>
                        <Text style={styles.exportHeaderText}>Export</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDeleteGroup} style={styles.deleteHeaderButton}>
                        <Text style={styles.deleteHeaderText}>Delete</Text>
                    </TouchableOpacity>
                    <View style={styles.statItem}>
                        <Text style={styles.statLabel}>Total Cotton</Text>
                        <Text style={styles.statValue}>{group.totalCotton} KG</Text>
                    </View>
                </View>
            </View>

            <View style={styles.actionRow}>
                <TouchableOpacity
                    style={[styles.actionButton, { backgroundColor: COLORS.primary }]}
                    onPress={() => setDailyEntryModal(true)}
                >
                    <Text style={styles.actionButtonText}>Record Work</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, { borderColor: COLORS.primary, borderWidth: 1 }]}
                    onPress={() => setAddLabourerModal(true)}
                >
                    <Text style={[styles.actionButtonText, { color: COLORS.primary }]}>Add Labourer</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Labourers in Group ({groupLabourers.length})</Text>

            <FlatList
                data={groupLabourers}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.labourerCard}>
                        <Text style={styles.labourerName}>{item.name}</Text>
                        <TouchableOpacity onPress={() => removeLabourerFromGroup(groupId, item.id)}>
                            <Text style={styles.removeText}>Remove</Text>
                        </TouchableOpacity>
                    </View>
                )}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No labourers assigned to this group yet.</Text>
                }
            />

            {/* Add Labourer Modal */}
            <Modal visible={addLabourerModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Assign Labourers</Text>
                            <TouchableOpacity onPress={() => setAddLabourerModal(false)}>
                                <Text style={styles.closeText}>Close</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.quickAddRow}>
                            <TextInput
                                style={styles.quickInput}
                                placeholder="New labourer name..."
                                value={newLabourerName}
                                onChangeText={setNewLabourerName}
                            />
                            <TouchableOpacity style={styles.quickAddButton} onPress={handleQuickAddLabourer}>
                                <Text style={styles.quickAddText}>+ Add</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Select from existing:</Text>
                        <FlatList
                            data={availableLabourers}
                            keyExtractor={(item) => item.id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.availableItem,
                                        selectedLabourerIds.includes(item.id) && styles.availableItemSelected
                                    ]}
                                    onPress={() => toggleLabourerSelection(item.id)}
                                >
                                    <View>
                                        <Text style={[
                                            styles.availableName,
                                            selectedLabourerIds.includes(item.id) && styles.availableNameSelected
                                        ]}>{item.name}</Text>
                                    </View>
                                    {selectedLabourerIds.includes(item.id) && (
                                        <Text style={styles.selectedCheck}>✓</Text>
                                    )}
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={<Text style={styles.emptyText}>No other labourers found.</Text>}
                            style={styles.availableList}
                        />

                        <TouchableOpacity
                            style={styles.confirmButton}
                            onPress={handleConfirmAssignment}
                        >
                            <Text style={styles.confirmButtonText}>
                                {selectedLabourerIds.length > 0
                                    ? `Assign Selected (${selectedLabourerIds.length})`
                                    : 'Assign Labourers'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Daily Entry Modal */}
            <Modal visible={dailyEntryModal} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Daily Work Entry</Text>

                        <Text style={styles.label}>Date (YYYY-MM-DD)</Text>
                        <TextInput
                            style={styles.input}
                            value={entryDate}
                            onChangeText={setEntryDate}
                        />

                        <ScrollView style={styles.entryScroll}>
                            {groupLabourers.map((l) => (
                                <View key={l.id} style={styles.entryRow}>
                                    <Text style={styles.entryName}>{l.name}</Text>
                                    <TextInput
                                        style={styles.weightInput}
                                        placeholder="Weight (KG)"
                                        keyboardType="numeric"
                                        value={weights[l.id] || ''}
                                        onChangeText={(v) => setWeights(prev => ({ ...prev, [l.id]: v }))}
                                    />
                                </View>
                            ))}
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelButton} onPress={() => setDailyEntryModal(false)}>
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveButton} onPress={handleSaveDailyEntry}>
                                <Text style={styles.saveButtonText}>Save Recording</Text>
                            </TouchableOpacity>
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
        backgroundColor: COLORS.primary,
        padding: SPACING.lg,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.white,
    },
    subtitle: {
        color: COLORS.white,
        opacity: 0.8,
        marginTop: 4,
    },
    headerActions: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: SPACING.md,
    },
    deleteHeaderButton: {
        backgroundColor: 'rgba(255, 59, 48, 0.2)',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: ROUNDNESS.sm,
    },
    exportHeaderButton: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        paddingHorizontal: SPACING.sm,
        paddingVertical: 4,
        borderRadius: ROUNDNESS.sm,
        borderWidth: 1,
        borderColor: COLORS.white,
    },
    exportHeaderText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    deleteHeaderText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    statItem: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: SPACING.sm,
        borderRadius: ROUNDNESS.sm,
        alignItems: 'flex-end',
    },
    statLabel: {
        color: COLORS.white,
        fontSize: 10,
        opacity: 0.8,
    },
    statValue: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    actionRow: {
        flexDirection: 'row',
        padding: SPACING.md,
        gap: SPACING.md,
    },
    actionButton: {
        flex: 1,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        alignItems: 'center',
    },
    actionButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        paddingHorizontal: SPACING.md,
        paddingTop: SPACING.sm,
    },
    list: {
        padding: SPACING.md,
    },
    labourerCard: {
        backgroundColor: COLORS.surface,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        marginBottom: SPACING.sm,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        elevation: 1,
    },
    labourerName: {
        fontSize: 16,
        color: COLORS.text,
    },
    removeText: {
        color: COLORS.pending,
        fontSize: 12,
    },
    emptyText: {
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginTop: SPACING.xl,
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
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.md,
    },
    availableItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: SPACING.md,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    availableName: {
        fontSize: 16,
        color: COLORS.text,
    },
    availableItemSelected: {
        backgroundColor: 'rgba(74, 144, 226, 0.1)',
        borderColor: COLORS.primary,
        borderWidth: 1,
    },
    availableNameSelected: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    selectedCheck: {
        color: COLORS.primary,
        fontWeight: 'bold',
    },
    availableList: {
        marginVertical: SPACING.md,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: SPACING.md,
    },
    closeText: {
        color: COLORS.textSecondary,
        fontWeight: 'bold',
    },
    quickAddRow: {
        flexDirection: 'row',
        gap: SPACING.sm,
        marginBottom: SPACING.md,
    },
    quickInput: {
        flex: 1,
        backgroundColor: COLORS.background,
        padding: 10,
        borderRadius: ROUNDNESS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    quickAddButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: SPACING.md,
        justifyContent: 'center',
        borderRadius: ROUNDNESS.md,
    },
    quickAddText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    confirmButton: {
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        alignItems: 'center',
        marginTop: SPACING.sm,
    },
    confirmButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
        fontSize: 16,
    },
    label: {
        fontSize: 12,
        color: COLORS.textSecondary,
        marginBottom: 4,
    },
    input: {
        backgroundColor: COLORS.background,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        marginBottom: SPACING.md,
        borderWidth: 1,
        borderColor: COLORS.border,
    },
    entryScroll: {
        maxHeight: 300,
    },
    entryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: SPACING.sm,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.border,
    },
    entryName: {
        flex: 1,
        fontSize: 16,
    },
    weightInput: {
        width: 100,
        backgroundColor: COLORS.background,
        padding: 8,
        borderRadius: ROUNDNESS.sm,
        borderWidth: 1,
        borderColor: COLORS.border,
        textAlign: 'center',
    },
    modalActions: {
        flexDirection: 'row',
        gap: SPACING.md,
        marginTop: SPACING.lg,
    },
    cancelButton: {
        flex: 1,
        padding: SPACING.md,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: COLORS.textSecondary,
    },
    saveButton: {
        flex: 2,
        backgroundColor: COLORS.primary,
        padding: SPACING.md,
        borderRadius: ROUNDNESS.md,
        alignItems: 'center',
    },
    saveButtonText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
});

export default GroupDetailsScreen;
