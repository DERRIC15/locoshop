import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { SegmentedControl } from '../../components/SegmentedControl';
import { register } from '../../store/authSlice';
import { colors } from '../../theme/colors';

export function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const submit = async () => {
    try {
      await dispatch(register({ name, email, phone, password, role })).unwrap();
    } catch (error) {
      Alert.alert('Registration failed', error.message);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Create account</Text>
      <SegmentedControl
        value={role}
        onChange={setRole}
        options={[
          { label: 'Customer', value: 'customer' },
          { label: 'Shop Owner', value: 'shop_owner' }
        ]}
      />
      <Input label="Full name" value={name} onChangeText={setName} />
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
      <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
      <Button title="Register" onPress={submit} loading={loading} />
      <Button title="Back to login" variant="secondary" onPress={() => navigation.goBack()} style={styles.secondary} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 28,
    marginBottom: 18
  },
  secondary: {
    marginTop: 12
  }
});
