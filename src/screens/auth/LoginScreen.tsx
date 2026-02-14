import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, ROUNDNESS } from '../../constants/theme';
import { authService } from '../../api/authService';

const LoginScreen = ({ navigation }: any) => {
    const { t } = useTranslation();
    const [mobileNumber, setMobileNumber] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequestOtp = async () => {
        if (mobileNumber.length !== 10) {
            Alert.alert(t('auth.error'), t('auth.invalidMobile'));
            return;
        }

        setLoading(true);
        try {
            await authService.requestOtp(mobileNumber);
            navigation.navigate('Otp', { mobileNumber });
        } catch (error: any) {
            Alert.alert(t('auth.error'), error.response?.data?.message || t('auth.requestFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>{t('auth.loginTitle')}</Text>
                <Text style={styles.subtitle}>{t('auth.loginSubtitle')}</Text>

                <View style={styles.inputContainer}>
                    <Text style={styles.prefix}>+91</Text>
                    <TextInput
                        style={styles.input}
                        placeholder={t('auth.mobilePlaceholder')}
                        placeholderTextColor={COLORS.textSecondary}
                        keyboardType="phone-pad"
                        maxLength={10}
                        value={mobileNumber}
                        onChangeText={setMobileNumber}
                        editable={!loading}
                    />
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleRequestOtp}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.buttonText}>{t('auth.sendOtp')}</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
        justifyContent: 'center',
    },
    content: {
        padding: SPACING.lg,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: COLORS.primary,
        marginBottom: SPACING.xs,
    },
    subtitle: {
        fontSize: 16,
        color: COLORS.textSecondary,
        marginBottom: SPACING.xl,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        paddingHorizontal: SPACING.md,
        marginBottom: SPACING.lg,
    },
    prefix: {
        fontSize: 18,
        color: COLORS.text,
        marginRight: SPACING.sm,
        fontWeight: 'bold',
    },
    input: {
        flex: 1,
        height: 50,
        fontSize: 18,
        color: COLORS.text,
    },
    button: {
        backgroundColor: COLORS.primary,
        height: 56,
        borderRadius: ROUNDNESS.md,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
    },
    buttonDisabled: {
        opacity: 0.7,
    },
    buttonText: {
        color: COLORS.white,
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default LoginScreen;
