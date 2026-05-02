import 'react-native-gesture-handler';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { store } from './src/store/store';
import { RootNavigator } from './src/navigation/RootNavigator';
import { initializeFirebaseMessaging } from './src/services/firebaseService';

export default function App() {
  useEffect(() => {
    initializeFirebaseMessaging();
  }, []);

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <RootNavigator />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    </Provider>
  );
}
