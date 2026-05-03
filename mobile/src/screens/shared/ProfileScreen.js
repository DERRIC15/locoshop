import { StyleSheet, Text, View, Pressable, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import crashlytics from '@react-native-firebase/crashlytics';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { logout } from '../../store/authSlice';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function ProfileScreen() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const menuItems = [
    { id: 'orders', title: 'My Orders', icon: 'receipt-outline', color: colors.primary },
    { id: 'address', title: 'Saved Addresses', icon: 'location-outline', color: '#8B5CF6' },
    { id: 'payment', title: 'Payment Methods', icon: 'card-outline', color: '#EC4899' },
    { id: 'notifications', title: 'Notifications', icon: 'notifications-outline', color: colors.accent },
    { id: 'help', title: 'Help & Support', icon: 'help-circle-outline', color: colors.info },
  ];

  return (
    <Screen withPadding={false}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
          </View>
          <Pressable style={styles.editBadge}>
            <Ionicons name="camera" size={14} color={colors.surface} />
          </Pressable>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userEmail}>{user?.email}</Text>

        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role?.replace('_', ' ')}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Account Settings</Text>
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <Pressable
              key={item.id}
              style={({ pressed }) => [
                styles.menuItem,
                index === menuItems.length - 1 && styles.noBorder,
                pressed && styles.menuItemPressed
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.menuText}>{item.title}</Text>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          ))}
        </View>

        <View style={styles.actionContainer}>
          <Button
            title="Log Out"
            variant="outline"
            onPress={() => dispatch(logout())}
            iconLeft={<Ionicons name="log-out-outline" size={20} color={colors.ink} />}
          />
        </View>

        <Text style={styles.version}>LocalMarket v1.0.0 (International Edition)</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.surface,
    alignItems: 'center',
    paddingVertical: 40,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 5,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: colors.primaryLight,
  },
  avatarText: {
    color: colors.surface,
    fontSize: 40,
    fontWeight: '800',
  },
  editBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.ink,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surface,
  },
  userName: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  userEmail: {
    color: colors.slate,
    fontSize: 15,
    marginTop: 4,
  },
  roleBadge: {
    marginTop: 12,
    backgroundColor: colors.secondaryLight,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    color: colors.secondary,
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  content: {
    padding: spacing.gutter,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 16,
    marginTop: 20,
    marginLeft: 4,
  },
  menuContainer: {
    backgroundColor: colors.surface,
    borderRadius: spacing.borderRadius.xl,
    paddingHorizontal: 16,
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.02,
    shadowRadius: 8,
    elevation: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  menuItemPressed: {
    opacity: 0.7,
  },
  noBorder: {
    borderBottomWidth: 0,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.ink,
  },
  actionContainer: {
    marginTop: 40,
    gap: 16,
  },
  devCrash: {
    alignItems: 'center',
    padding: 12,
  },
  devText: {
    color: colors.muted,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
  version: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
    marginTop: 24,
    marginBottom: 40,
  }
});
