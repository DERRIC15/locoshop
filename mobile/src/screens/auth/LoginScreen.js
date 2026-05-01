import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { login } from '../../store/authSlice';
import { colors } from '../../theme/colors';

export function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [email, setEmail] = useState('customer@localmarket.test');
  const [password, setPassword] = useState('Password@123');

  const submit = async () => {
    try {
      await dispatch(login({ email, password })).unwrap();
    } catch (error) {
      Alert.alert('Login failed', error.message);
    }
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.brand}>LocalMarket</Text>
        <Text style={styles.subtitle}>Sell local. Buy nearby. Keep the shop owner in control.</Text>
      </View>
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Login" onPress={submit} loading={loading} />
      <Button title="Create an account" variant="secondary" onPress={() => navigation.navigate('Register')} style={styles.secondary} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 36,
    marginBottom: 34
  },
  brand: {
    color: colors.ink,
    fontSize: 38,
    fontWeight: '900'
  },
  subtitle: {
    color: colors.muted,
    fontSize: 16,
    lineHeight: 23,
    marginTop: 8
  },
  secondary: {
    marginTop: 12
  }
});
