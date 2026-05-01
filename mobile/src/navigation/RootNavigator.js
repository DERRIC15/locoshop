import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { bootstrapAuth } from '../store/authSlice';
import { AuthStack } from './AuthStack';
import { CustomerTabs } from './CustomerTabs';
import { DeliveryTabs } from './DeliveryTabs';
import { OwnerTabs } from './OwnerTabs';
import { colors } from '../theme/colors';

const Stack = createNativeStackNavigator();

export function RootNavigator() {
  const dispatch = useDispatch();
  const { user, bootstrapped } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(bootstrapAuth());
  }, [dispatch]);

  if (!bootstrapped) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : user.role === 'shop_owner' ? (
          <Stack.Screen name="Owner" component={OwnerTabs} />
        ) : user.role === 'delivery_partner' ? (
          <Stack.Screen name="Delivery" component={DeliveryTabs} />
        ) : (
          <Stack.Screen name="Customer" component={CustomerTabs} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
