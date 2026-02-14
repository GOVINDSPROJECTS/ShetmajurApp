import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import OtpScreen from '../screens/auth/OtpScreen';
import { useTranslation } from 'react-i18next';
import { COLORS } from '../constants/theme';

const Stack = createNativeStackNavigator();

const AuthStack = () => {
    const { t } = useTranslation();

    return (
        <Stack.Navigator
            screenOptions={{
                headerStyle: { backgroundColor: COLORS.primary },
                headerTintColor: COLORS.white,
                headerTitleStyle: { fontWeight: 'bold' },
            }}
        >
            <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Otp"
                component={OtpScreen}
                options={{ title: t('auth.otpTitle') }}
            />
        </Stack.Navigator>
    );
};

export default AuthStack;
