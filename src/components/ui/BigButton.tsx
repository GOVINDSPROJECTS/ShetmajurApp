import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS, ROUNDNESS, SPACING } from '../../constants/theme';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

interface BigButtonProps {
    title: string;
    onPress: () => void;
    icon?: string;
    variant?: 'primary' | 'secondary' | 'outline' | 'danger';
    style?: ViewStyle;
    disabled?: boolean;
}

const BigButton: React.FC<BigButtonProps> = ({
    title,
    onPress,
    icon,
    variant = 'primary',
    style,
    disabled = false
}) => {

    const getBackgroundColor = () => {
        if (disabled) return '#BDBDBD';
        switch (variant) {
            case 'primary': return COLORS.primary;
            case 'secondary': return COLORS.secondary;
            case 'danger': return COLORS.danger;
            case 'outline': return 'transparent';
            default: return COLORS.primary;
        }
    };

    const getTextColor = () => {
        if (disabled) return '#757575';
        if (variant === 'outline') return COLORS.primary;
        return COLORS.white;
    };

    return (
        <TouchableOpacity
            style={[
                styles.container,
                {
                    backgroundColor: getBackgroundColor(),
                    borderColor: variant === 'outline' ? COLORS.primary : 'transparent',
                    borderWidth: variant === 'outline' ? 2 : 0,
                },
                style
            ]}
            onPress={onPress}
            disabled={disabled}
            activeOpacity={0.8}
        >
            {icon && (
                <Icon
                    name={icon}
                    size={28}
                    color={getTextColor()}
                    style={styles.icon}
                />
            )}
            <Text style={[styles.text, { color: getTextColor() }]}>
                {title}
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 18,
        paddingHorizontal: SPACING.lg,
        borderRadius: ROUNDNESS.lg,
        elevation: 4, // Android shadow
        shadowColor: '#000', // iOS shadow
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        minHeight: 60,
    },
    icon: {
        marginRight: SPACING.md,
    },
    text: {
        fontSize: 18,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});

export default BigButton;
