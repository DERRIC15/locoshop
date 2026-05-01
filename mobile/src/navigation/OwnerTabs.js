import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { OwnerDashboardScreen } from '../screens/owner/OwnerDashboardScreen';
import { OwnerProductsScreen } from '../screens/owner/OwnerProductsScreen';
import { OwnerOrdersScreen } from '../screens/owner/OwnerOrdersScreen';
import { ShopSetupScreen } from '../screens/owner/ShopSetupScreen';
import { ProfileScreen } from '../screens/shared/ProfileScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

export function OwnerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 8 }
      }}
    >
      <Tab.Screen name="Dashboard" component={OwnerDashboardScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Products" component={OwnerProductsScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Orders" component={OwnerOrdersScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Shop" component={ShopSetupScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: () => null }} />
    </Tab.Navigator>
  );
}
