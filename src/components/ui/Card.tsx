import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, ROUNDNESS, SPACING } from '../../constants/theme';

interface CardProps {
    children: React.ReactNode;
    style?: ViewStyle;
    noPadding?: boolean;
}

const Card: React.FC<CardProps> = ({ children, style, noPadding = false }) => {
    return (
        <View style={[
            styles.container,
            !noPadding && { padding: SPACING.md },
            style
        ]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.md,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        marginBottom: SPACING.md,
    },
});

export default Card;
