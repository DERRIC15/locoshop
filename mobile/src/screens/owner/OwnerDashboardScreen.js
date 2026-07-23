import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { shopApi } from '../../api/shopApi';
import { EmptyState } from '../../components/EmptyState';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export function OwnerDashboardScreen() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const load = async () => {
    setLoading(true);
    try {
      const result = await shopApi.dashboard();
      setData(result);
    } catch (error) {
      setData(null);
      if (error.status !== 404) Alert.alert('Dashboard unavailable', error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!data) {
    return (
      <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />} backgroundColor="#F6F8FB">
        <Text style={styles.emptyKicker}>D SHOPS OPS</Text>
        <Text style={styles.emptyTitle}>Enterprise dashboard</Text>
        <EmptyState title="Register your shop" message="Create your shop profile before adding products and accepting orders." />
      </Screen>
    );
  }

  const dashboard = data.dashboard || {};

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />} withPadding={false} backgroundColor="#F6F8FB">
      <View style={styles.hero}>
        <View style={styles.heroGlow} />
        <Text style={styles.kicker}>LIVE COMMAND CENTER</Text>
        <Text style={styles.title}>{data.shop.name}</Text>
        <View style={styles.statusRow}>
          <View style={styles.liveDot} />
          <Text style={styles.status}>{data.shop.status}</Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.grid}>
          <Metric icon="receipt" label="Orders" value={dashboard.orders || 0} accent={colors.cyan} />
          <Metric icon="trending-up" label="Revenue" value={`Rs ${Math.round(dashboard.revenue || 0)}`} accent={colors.accent} />
          <Metric icon="analytics" label="Commission" value={`Rs ${Math.round(dashboard.commission || 0)}`} accent={colors.violet} />
          <Metric icon="wallet" label="Earnings" value={`Rs ${Math.round(dashboard.earnings || 0)}`} accent={colors.secondary} />
        </View>

        <View style={styles.intelligencePanel}>
          <View style={styles.panelHeader}>
            <Ionicons name="sparkles" size={20} color={colors.primary} />
            <Text style={styles.panelTitle}>Inventory intelligence</Text>
          </View>
          <View style={styles.heatmap}>
            {[0.42, 0.76, 0.55, 0.88, 0.34, 0.67, 0.93, 0.49].map((opacity, index) => (
              <View key={index} style={[styles.heatCell, { opacity }]} />
            ))}
          </View>
          <Text style={styles.panelCopy}>Demand is strongest near evening delivery windows. Keep top essentials stocked for faster conversion.</Text>
        </View>
      </View>
    </Screen>
  );
}

function Metric({ icon, label, value, accent }) {
  return (
    <View style={styles.metric}>
      <View style={[styles.metricIcon, { backgroundColor: `${accent}22` }]}>
        <Ionicons name={icon} size={18} color={accent} />
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 176,
    padding: spacing.gutter,
    justifyContent: 'flex-end',
    backgroundColor: colors.midnight,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden'
  },
  heroGlow: {
    position: 'absolute',
    top: -90,
    right: -40,
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: 'rgba(139,92,246,0.34)'
  },
  kicker: {
    color: '#C4B5FD',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4
  },
  title: {
    marginTop: 6,
    color: colors.surface,
    fontSize: 30,
    fontWeight: '900'
  },
  statusRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.secondary
  },
  status: {
    color: '#EDE9FE',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'capitalize'
  },
  content: {
    padding: spacing.gutter,
    paddingBottom: 28
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  metric: {
    width: '48%',
    minHeight: 138,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center'
  },
  metricValue: {
    marginTop: 14,
    color: colors.ink,
    fontSize: 22,
    fontWeight: '900'
  },
  metricLabel: {
    color: colors.slate,
    marginTop: 4,
    fontWeight: '800'
  },
  intelligencePanel: {
    marginTop: 16,
    padding: 16,
    borderRadius: 26,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  panelTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900'
  },
  heatmap: {
    marginTop: 16,
    height: 86,
    flexDirection: 'row',
    gap: 7
  },
  heatCell: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: colors.primary
  },
  panelCopy: {
    marginTop: 14,
    color: colors.slate,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700'
  },
  emptyKicker: {
    color: colors.primary,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 30,
    fontWeight: '900',
    marginTop: 6,
    marginBottom: 16
  }
});
