import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { Screen } from '../../components/Screen';
import { SegmentedControl } from '../../components/SegmentedControl';
import { requestOtp, verifyOtp } from '../../store/authSlice';
import { colors } from '../../theme/colors';

export function LoginScreen() {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);
  const [intent, setIntent] = useState('login');
  const [role, setRole] = useState('customer');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('customer@localmarket.test');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  const sendOtp = async () => {
    try {
      const result = await dispatch(requestOtp({ identifier, role, intent, name: name.trim() || undefined })).unwrap();
      setOtpSent(true);
      Alert.alert('OTP ready', `Use OTP 123456 for this local test account. Real SMS/email delivery will be connected later.`);
    } catch (error) {
      Alert.alert('Could not send OTP', error.message);
    }
  };

  const submitOtp = async () => {
    try {
      await dispatch(verifyOtp({ identifier, otp, role, intent })).unwrap();
    } catch (error) {
      Alert.alert('OTP verification failed', error.message);
    }
  };

  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.brand}>LocalMarket</Text>
        <Text style={styles.subtitle}>{intent === 'login' ? 'Login with OTP using your phone number or email.' : 'Create your account with one OTP verification.'}</Text>
      </View>

      <SegmentedControl
        value={intent}
        onChange={(value) => {
          setIntent(value);
          setOtpSent(false);
          setOtp('');
        }}
        options={[
          { label: 'Login', value: 'login' },
          { label: 'New user', value: 'create' }
        ]}
      />

      <SegmentedControl
        value={role}
        onChange={(value) => {
          setRole(value);
          setOtpSent(false);
          setOtp('');
        }}
        options={[
          { label: 'Customer', value: 'customer' },
          { label: 'Owner', value: 'shop_owner' },
          { label: 'Delivery', value: 'delivery_partner' }
        ]}
      />

      {intent === 'create' ? <Input label="Full name" value={name} onChangeText={setName} placeholder="Your name" /> : null}

      <Input
        label="Phone or email"
        value={identifier}
        onChangeText={(value) => {
          setIdentifier(value);
          setOtpSent(false);
          setOtp('');
        }}
        placeholder="9876543210 or name@email.com"
        keyboardType={identifier.includes('@') ? 'email-address' : 'default'}
      />

      {otpSent ? (
        <>
          <Text style={styles.testOtp}>Local test OTP: 123456</Text>
          <Input label="Enter 6-digit OTP" value={otp} onChangeText={setOtp} keyboardType="number-pad" />
          <Button title="Verify and login" onPress={submitOtp} loading={loading} />
          <Button title="Resend OTP" variant="secondary" onPress={sendOtp} loading={loading} style={styles.secondary} />
        </>
      ) : (
        <Button title={intent === 'login' ? 'Send OTP' : 'Create user'} onPress={sendOtp} loading={loading} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    marginTop: 36,
    marginBottom: 28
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
  testOtp: {
    color: colors.primaryDark,
    fontWeight: '900',
    marginBottom: 12,
    backgroundColor: '#E7F7EF',
    padding: 12,
    borderRadius: 8
  },
  secondary: {
    marginTop: 12
  }
});
