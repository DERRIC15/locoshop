import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import crashlytics from '@react-native-firebase/crashlytics';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '../../components/Button';
import { Screen } from '../../components/Screen';
import { logout } from '../../store/authSlice';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const accountActions = [
  { id: 'orders', title: 'My Orders', subtitle: 'Track, reorder, invoices', icon: 'receipt', color: colors.primary },
  { id: 'payments', title: 'Payments & Wallet', subtitle: 'Cards, UPI, D Shops Pay', icon: 'card', color: colors.accent },
  { id: 'addresses', title: 'Smart Addresses', subtitle: 'Home, work, drop points', icon: 'location', color: colors.cyan },
  { id: 'support', title: 'Help & Concierge', subtitle: 'Live help and issue center', icon: 'chatbubbles', color: colors.secondary },
  { id: 'security', title: 'Privacy & Security', subtitle: 'Sessions, devices, trust score', icon: 'shield-checkmark', color: colors.violet },
  { id: 'notifications', title: 'Notifications', subtitle: 'Delivery and offer alerts', icon: 'notifications', color: colors.coral }
];

export function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [activeSheet, setActiveSheet] = useState(null);

  const openAction = (id) => {
    if (id === 'orders') {
      navigation?.navigate?.('Orders');
      return;
    }
    setActiveSheet(id);
  };

  const sheetTitle = accountActions.find((item) => item.id === activeSheet)?.title;

  return (
    <Screen withPadding={false} backgroundColor="#F6F8FB">
      <View style={styles.header}>
        <View style={styles.headerGlow} />
        <View style={styles.avatarRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0)?.toUpperCase?.() || 'U'}</Text>
          </View>
          <Pressable style={styles.editBadge} onPress={() => setActiveSheet('profile')}>
            <Ionicons name="create" size={14} color={colors.surface} />
          </Pressable>
        </View>
        <Text style={styles.userName}>{user?.name || 'D Shops User'}</Text>
        <Text style={styles.userEmail}>{user?.email || 'user@dshops.com'}</Text>
        <View style={styles.trustRow}>
          <View style={styles.trustPill}>
            <Ionicons name="sparkles" size={13} color="#FDE68A" />
            <Text style={styles.trustText}>Trust 98</Text>
          </View>
          <View style={styles.trustPill}>
            <Ionicons name="shield-checkmark" size={13} color={colors.secondary} />
            <Text style={styles.trustText}>{user?.role?.replace('_', ' ') || 'customer'}</Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.walletCard}>
          <View>
            <Text style={styles.walletKicker}>D SHOPS PAY</Text>
            <Text style={styles.walletBalance}>Rs 2,480</Text>
            <Text style={styles.walletMeta}>Cashback, credits and refunds</Text>
          </View>
          <Pressable style={styles.walletButton} onPress={() => setActiveSheet('payments')}>
            <Text style={styles.walletButtonText}>Manage</Text>
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Account command center</Text>
        <View style={styles.actionGrid}>
          {accountActions.map((item) => (
            <Pressable key={item.id} style={styles.actionCard} onPress={() => openAction(item.id)}>
              <View style={[styles.actionIcon, { backgroundColor: `${item.color}20` }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionSubtitle}>{item.subtitle}</Text>
            </Pressable>
          ))}
        </View>

        {__DEV__ ? (
          <Pressable
            style={styles.devCrash}
            onPress={() => {
              crashlytics().log('Profile dev crash test pressed');
              crashlytics().crash();
            }}
          >
            <Ionicons name="bug" size={18} color={colors.danger} />
            <Text style={styles.devCrashText}>Developer Crash Test</Text>
          </Pressable>
        ) : null}

        <View style={styles.logoutWrap}>
          <Button
            title="Log Out"
            variant="outline"
            onPress={() => dispatch(logout())}
            iconLeft={<Ionicons name="log-out-outline" size={20} color={colors.ink} />}
          />
        </View>
      </View>

      <Modal visible={Boolean(activeSheet)} transparent animationType="slide" onRequestClose={() => setActiveSheet(null)}>
        <View style={styles.sheetBackdrop}>
          <View style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Pressable style={styles.sheetClose} onPress={() => setActiveSheet(null)}>
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.sheetKicker}>D SHOPS</Text>
            <Text style={styles.sheetTitle}>{sheetTitle || 'Profile Details'}</Text>
            <Text style={styles.sheetCopy}>{getSheetCopy(activeSheet)}</Text>
            <View style={styles.sheetRows}>
              {getSheetRows(activeSheet).map((row) => (
                <Pressable
                  key={row.title}
                  style={styles.sheetRow}
                  onPress={() => Alert.alert(row.title, row.message)}
                >
                  <Ionicons name={row.icon} size={18} color={colors.primary} />
                  <View style={styles.sheetRowText}>
                    <Text style={styles.sheetRowTitle}>{row.title}</Text>
                    <Text style={styles.sheetRowMeta}>{row.meta}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              ))}
            </View>
            <Pressable style={styles.sheetButton} onPress={() => setActiveSheet(null)}>
              <Text style={styles.sheetButtonText}>Done</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

function getSheetCopy(id) {
  switch (id) {
    case 'payments':
      return 'Manage payment methods, refunds, wallet balance and transaction preferences.';
    case 'addresses':
      return 'Save smart drop points and estimate fastest delivery access.';
    case 'support':
      return 'Get help for orders, refunds, delivery issues and store questions.';
    case 'security':
      return 'Review devices, privacy controls and account protection settings.';
    case 'notifications':
      return 'Choose how D Shops alerts you about orders and offers.';
    default:
      return 'Update your profile details and personalization preferences.';
  }
}

function getSheetRows(id) {
  const rows = {
    payments: [
      { title: 'Add payment method', meta: 'Card, UPI, wallet', icon: 'add-circle', message: 'Payment method setup is ready for provider integration.' },
      { title: 'Transaction history', meta: 'Refunds and receipts', icon: 'receipt', message: 'Transaction records will appear here.' },
      { title: 'Auto checkout', meta: 'One-tap order preference', icon: 'flash', message: 'Auto checkout preference saved locally in this prototype.' }
    ],
    addresses: [
      { title: 'Home', meta: 'House 12, Market Road', icon: 'home', message: 'Home address selected.' },
      { title: 'Work', meta: 'Add office drop point', icon: 'business', message: 'Work address flow opened.' },
      { title: 'Smart drop point', meta: 'Fastest rider handoff', icon: 'navigate', message: 'Smart drop point suggestion enabled.' }
    ],
    support: [
      { title: 'Live chat', meta: 'Average wait under 2 min', icon: 'chatbubble', message: 'Support chat will connect here.' },
      { title: 'Order issue', meta: 'Refunds, missing items', icon: 'alert-circle', message: 'Order issue flow opened.' },
      { title: 'Call concierge', meta: 'Priority customer support', icon: 'call', message: 'Concierge call requested.' }
    ],
    security: [
      { title: 'Active sessions', meta: '1 device online', icon: 'phone-portrait', message: 'Current device is trusted.' },
      { title: 'Privacy controls', meta: 'Location and shopping data', icon: 'lock-closed', message: 'Privacy controls opened.' },
      { title: 'Trust score', meta: '98 excellent', icon: 'shield', message: 'Trust score verified.' }
    ],
    notifications: [
      { title: 'Delivery alerts', meta: 'Realtime rider updates', icon: 'bicycle', message: 'Delivery alerts enabled.' },
      { title: 'Deal alerts', meta: 'Personalized offers', icon: 'sparkles', message: 'Deal alerts enabled.' },
      { title: 'Payment alerts', meta: 'Receipts and refunds', icon: 'card', message: 'Payment alerts enabled.' }
    ],
    profile: [
      { title: 'Edit name', meta: 'Profile identity', icon: 'person', message: 'Profile editing will be connected here.' },
      { title: 'Avatar', meta: 'Personalize account', icon: 'camera', message: 'Avatar update opened.' },
      { title: 'Preferences', meta: 'Shopping style', icon: 'options', message: 'Preference center opened.' }
    ]
  };

  return rows[id] || rows.profile;
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 38,
    paddingHorizontal: spacing.gutter,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
    backgroundColor: colors.midnight,
    overflow: 'hidden'
  },
  headerGlow: {
    position: 'absolute',
    top: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(139,92,246,0.35)'
  },
  avatarRow: {
    position: 'relative'
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.20)'
  },
  avatarText: {
    color: colors.surface,
    fontSize: 38,
    fontWeight: '900'
  },
  editBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.cyan,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.midnight
  },
  userName: {
    marginTop: 16,
    color: colors.surface,
    fontSize: 25,
    fontWeight: '900'
  },
  userEmail: {
    color: '#C4B5FD',
    fontSize: 14,
    marginTop: 4,
    fontWeight: '700'
  },
  trustRow: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 8
  },
  trustPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    minHeight: 30,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)'
  },
  trustText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '900',
    textTransform: 'capitalize'
  },
  content: {
    padding: spacing.gutter,
    paddingBottom: 100
  },
  walletCard: {
    marginTop: -42,
    minHeight: 116,
    padding: 18,
    borderRadius: 26,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8
  },
  walletKicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2
  },
  walletBalance: {
    marginTop: 5,
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900'
  },
  walletMeta: {
    marginTop: 4,
    color: colors.slate,
    fontSize: 12,
    fontWeight: '700'
  },
  walletButton: {
    minHeight: 38,
    paddingHorizontal: 13,
    borderRadius: 14,
    justifyContent: 'center',
    backgroundColor: colors.midnight
  },
  walletButtonText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '900'
  },
  sectionTitle: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    marginTop: 24,
    marginBottom: 12
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  actionCard: {
    width: '48%',
    minHeight: 150,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center'
  },
  actionTitle: {
    marginTop: 12,
    color: colors.ink,
    fontSize: 15,
    fontWeight: '900'
  },
  actionSubtitle: {
    marginTop: 5,
    color: colors.slate,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '700'
  },
  devCrash: {
    marginTop: 18,
    minHeight: 48,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA'
  },
  devCrashText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '900'
  },
  logoutWrap: {
    marginTop: 20
  },
  sheetBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(8,10,31,0.58)'
  },
  sheet: {
    minHeight: 470,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 20,
    backgroundColor: colors.surface
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 46,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginBottom: 14
  },
  sheetClose: {
    position: 'absolute',
    top: 18,
    right: 18,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background
  },
  sheetKicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2
  },
  sheetTitle: {
    marginTop: 6,
    color: colors.ink,
    fontSize: 27,
    fontWeight: '900'
  },
  sheetCopy: {
    marginTop: 8,
    color: colors.slate,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '700'
  },
  sheetRows: {
    marginTop: 18,
    gap: 10
  },
  sheetRow: {
    minHeight: 64,
    borderRadius: 18,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border
  },
  sheetRowText: {
    flex: 1
  },
  sheetRowTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '900'
  },
  sheetRowMeta: {
    marginTop: 2,
    color: colors.slate,
    fontSize: 11,
    fontWeight: '700'
  },
  sheetButton: {
    marginTop: 18,
    minHeight: 50,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.midnight
  },
  sheetButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '900'
  }
});
