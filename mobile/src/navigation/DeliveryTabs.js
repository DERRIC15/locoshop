import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DeliveryTrackingScreen } from '../screens/delivery/DeliveryTrackingScreen';
import { ProfileScreen } from '../screens/shared/ProfileScreen';
import { colors } from '../theme/colors';

const Tab = createBottomTabNavigator();

export function DeliveryTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryDark,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { height: 62, paddingBottom: 8, paddingTop: 8 }
      }}
    >
      <Tab.Screen name="Deliveries" component={DeliveryTrackingScreen} options={{ tabBarIcon: () => null }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ tabBarIcon: () => null }} />
    </Tab.Navigator>
  );
}
