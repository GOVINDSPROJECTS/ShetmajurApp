import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Animated,
    TouchableWithoutFeedback,
} from 'react-native';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface SmartFABProps {
    onLogWork: () => void;
    onMakePayment: () => void;
}

const SmartFAB: React.FC<SmartFABProps> = ({ onLogWork, onMakePayment }) => {
    const [isOpen, setIsOpen] = useState(false);
    const animation = useRef(new Animated.Value(0)).current;

    const toggleMenu = () => {
        const toValue = isOpen ? 0 : 1;
        Animated.spring(animation, {
            toValue,
            useNativeDriver: true,
            friction: 5,
        }).start();
        setIsOpen(!isOpen);
    };

    const rotation = animation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '45deg'],
    });

    const paymentStyle = {
        transform: [
            { scale: animation },
            {
                translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -80],
                }),
            },
        ],
        opacity: animation,
    };

    const workStyle = {
        transform: [
            { scale: animation },
            {
                translateY: animation.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, -160],
                }),
            },
        ],
        opacity: animation,
    };

    return (
        <View style={styles.container}>
            {isOpen && (
                <TouchableWithoutFeedback onPress={toggleMenu}>
                    <View style={styles.overlay} />
                </TouchableWithoutFeedback>
            )}

            {/* Log Work Button (Top) */}
            <Animated.View style={[styles.menuItem, workStyle]}>
                <TouchableOpacity style={styles.actionButton} onPress={() => { toggleMenu(); onLogWork(); }}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Log Work (Cotton)</Text>
                    </View>
                    <View style={[styles.fab, styles.fabWork]}>
                        <Icon name="flower-tulip" size={24} color={COLORS.white} />
                    </View>
                </TouchableOpacity>
            </Animated.View>

            {/* Make Payment Button (Middle) */}
            <Animated.View style={[styles.menuItem, paymentStyle]}>
                <TouchableOpacity style={styles.actionButton} onPress={() => { toggleMenu(); onMakePayment(); }}>
                    <View style={styles.labelContainer}>
                        <Text style={styles.label}>Make Payment (Cash)</Text>
                    </View>
                    <View style={[styles.fab, styles.fabPayment]}>
                        <Icon name="cash-multiple" size={24} color={COLORS.white} />
                    </View>
                </TouchableOpacity>
            </Animated.View>

            {/* Main Toggle Button */}
            <TouchableOpacity
                style={[styles.fab, styles.fabMain]}
                onPress={toggleMenu}
                activeOpacity={0.8}
            >
                <Animated.View style={{ transform: [{ rotate: rotation }] }}>
                    <Icon name="plus" size={32} color={COLORS.white} />
                </Animated.View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: SPACING.lg,
        right: SPACING.lg,
        alignItems: 'flex-end',
        zIndex: 999,
    },
    overlay: {
        position: 'absolute',
        bottom: -200,
        right: -200,
        width: 1000,
        height: 1000,
        backgroundColor: 'rgba(0,0,0,0.5)',
        // We use a large overlay to detect taps outside
    },
    fab: {
        width: 56,
        height: 56,
        borderRadius: 28,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
    },
    fabMain: {
        backgroundColor: COLORS.primary,
        zIndex: 2,
    },
    fabPayment: {
        backgroundColor: COLORS.secondary,
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    fabWork: {
        backgroundColor: COLORS.primaryLight,
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    menuItem: {
        position: 'absolute',
        bottom: 8,
        right: 4,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    labelContainer: {
        backgroundColor: COLORS.surface,
        paddingHorizontal: SPACING.md,
        paddingVertical: 6,
        borderRadius: ROUNDNESS.md,
        marginRight: SPACING.md,
        elevation: 2,
    },
    label: {
        fontWeight: 'bold',
        color: COLORS.text,
    },
});

export default SmartFAB;
