import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { COLORS } from './src/constants/theme';
import { useAuthStore } from './src/store/authStore';
import './src/i18n/i18n'; // Initialize i18n

// Auth Screens
import LoginScreen from './src/screens/auth/LoginScreen';
import OTPScreen from './src/screens/auth/OtpScreen';

// App Screens
import LabourersScreen from './src/screens/labourers/LabourersScreen';
import LabourDetailsScreen from './src/screens/labourers/LabourDetailsScreen';
import GroupsScreen from './src/screens/groups/GroupsScreen';
import GroupDetailsScreen from './src/screens/groups/GroupDetailsScreen';
import PaymentScreen from './src/screens/payments/PaymentScreen';
import SettingsScreen from './src/screens/settings/SettingsScreen';
import DashboardScreen from './src/screens/dashboard/DashboardScreen';
import RecordsScreen from './src/screens/records/RecordsScreen';
import MoreScreen from './src/screens/more/MoreScreen'; // Ensure this is imported

import SyncManager from './src/components/SyncManager';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Otp" component={OTPScreen} />
  </Stack.Navigator>
);

const LabourersStack = () => (
  <Stack.Navigator screenOptions={{
    headerStyle: { backgroundColor: COLORS.primary },
    headerTintColor: COLORS.white,
    title: 'Labourers'
  }}>
    <Stack.Screen name="LabourersMain" component={LabourersScreen} options={{ headerShown: false }} />
    <Stack.Screen name="LabourDetails" component={LabourDetailsScreen} options={{ title: 'Labourer Details' }} />
  </Stack.Navigator>
);

const GroupsStack = () => (
  <Stack.Navigator screenOptions={{
    headerStyle: { backgroundColor: COLORS.primary },
    headerTintColor: COLORS.white,
    title: 'Groups'
  }}>
    <Stack.Screen name="GroupsMain" component={GroupsScreen} options={{ headerShown: false }} />
    <Stack.Screen name="GroupDetails" component={GroupDetailsScreen} options={{ title: 'Group Details' }} />
  </Stack.Navigator>
);

const MainTabs = () => {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          height: 65,
          paddingBottom: 10,
          paddingTop: 10,
        },
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.white,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Records') {
            iconName = focused ? 'history' : 'clock-outline';
          } else if (route.name === 'More') {
            iconName = focused ? 'menu' : 'menu';
          }

          return <Icon name={iconName || 'circle'} size={32} color={color} />;
        },
        tabBarLabelStyle: {
          fontSize: 14,
          fontWeight: '600',
          marginTop: 2,
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ title: t('common.home'), headerShown: false }} // Dashboard has its own header
      />
      <Tab.Screen
        name="Records"
        component={RecordsScreen}
        options={{ title: 'Records' }}
      />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{ title: 'More' }}
      />
    </Tab.Navigator>
  );
};

function App(): React.JSX.Element {
  const token = useAuthStore((state) => state.token);

  return (
    <SafeAreaProvider>
      <SyncManager />
      <NavigationContainer>
        {token ? (
          <Stack.Navigator
            screenOptions={{
              headerStyle: { backgroundColor: COLORS.primary },
              headerTintColor: COLORS.white,
              headerShown: false,
            }}
          >
            {/* Main Tabs is the root */}
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
            />

            {/* Feature Stacks (Push on top of tabs) */}
            <Stack.Screen
              name="LabourersStack"
              component={LabourersStack}
            />
            <Stack.Screen
              name="GroupsStack"
              component={GroupsStack}
            />
            <Stack.Screen
              name="Settings"
              component={SettingsScreen}
              options={{
                headerShown: true,
                title: 'Settings'
              }}
            />
          </Stack.Navigator>
        ) : (
          <AuthStack />
        )}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
