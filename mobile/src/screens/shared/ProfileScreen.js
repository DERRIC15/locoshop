import { StyleSheet, Text, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { logout } from '../../store/authSlice';
import { colors } from '../../theme/colors';

export function ProfileScreen() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <Screen>
      <Text style={styles.title}>Profile</Text>
      <View style={styles.card}>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.meta}>{user?.email}</Text>
        <Text style={styles.badge}>{user?.role?.replace('_', ' ')}</Text>
      </View>
      <Button title="Logout" variant="secondary" onPress={() => dispatch(logout())} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900',
    marginBottom: 16
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 8,
    padding: 18,
    marginBottom: 18
  },
  name: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '900'
  },
  meta: {
    color: colors.muted,
    marginTop: 5
  },
  badge: {
    alignSelf: 'flex-start',
    color: colors.primaryDark,
    backgroundColor: '#E7F7EF',
    fontWeight: '900',
    textTransform: 'capitalize',
    marginTop: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8
  }
});
