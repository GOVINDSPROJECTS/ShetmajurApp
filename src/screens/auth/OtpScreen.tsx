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
import { useAuthStore } from '../../store/authStore';
import { ReportService } from '../../services/reportService';

const OtpScreen = ({ route }: any) => {
    const { t } = useTranslation();
    const { mobileNumber } = route.params;
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const setAuth = useAuthStore((state) => state.setAuth);

    const handleVerifyOtp = async () => {
        if (otp.length !== 6) {
            Alert.alert(t('auth.error'), t('auth.invalidOtp'));
            return;
        }

        setLoading(true);
        try {
            const data = await authService.verifyOtp(mobileNumber, otp);
            setAuth(data.access_token, data.user);

            // Proactively request storage permission for reports
            await ReportService.requestStoragePermission();
        } catch (error: any) {
            Alert.alert(t('auth.error'), error.response?.data?.message || t('auth.verifyFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.content}>
                <Text style={styles.title}>{t('auth.otpTitle')}</Text>
                <Text style={styles.subtitle}>{t('auth.otpSubtitle', { mobile: mobileNumber })}</Text>

                <TextInput
                    style={styles.input}
                    placeholder="000000"
                    placeholderTextColor={COLORS.textSecondary}
                    keyboardType="number-pad"
                    maxLength={6}
                    value={otp}
                    onChangeText={setOtp}
                    editable={!loading}
                />

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleVerifyOtp}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color={COLORS.white} />
                    ) : (
                        <Text style={styles.buttonText}>{t('auth.verify')}</Text>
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
    input: {
        backgroundColor: COLORS.surface,
        borderRadius: ROUNDNESS.md,
        borderWidth: 1,
        borderColor: COLORS.border,
        height: 60,
        fontSize: 24,
        textAlign: 'center',
        color: COLORS.text,
        letterSpacing: 8,
        marginBottom: SPACING.lg,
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

export default OtpScreen;
