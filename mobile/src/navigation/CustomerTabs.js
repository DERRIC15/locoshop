import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen } from '../screens/customer/HomeScreen';
import { ProductSearchScreen } from '../screens/customer/ProductSearchScreen';
import { CartScreen } from '../screens/customer/CartScreen';
import { CustomerOrdersScreen } from '../screens/customer/CustomerOrdersScreen';
import { ProfileScreen } from '../screens/shared/ProfileScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

export function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 8 }
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Search" component={ProductSearchScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Orders" component={CustomerOrdersScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: () => null }} />
    </Tab.Navigator>
  );
}
