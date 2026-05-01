import { useCallback, useState } from 'react';
import { Alert, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { shopApi } from '../../api/shopApi';
import { EmptyState } from '../../components/EmptyState';
import { Screen } from '../../components/Screen';
import { colors } from '../../theme/colors';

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
      <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
        <Text style={styles.title}>Dashboard</Text>
        <EmptyState title="Register your shop" message="Create your shop profile before adding products and accepting orders." />
      </Screen>
    );
  }

  const dashboard = data.dashboard || {};

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <Text style={styles.title}>Dashboard</Text>
      <Text style={styles.shop}>{data.shop.name} • {data.shop.status}</Text>
      <View style={styles.grid}>
        <Metric label="Orders" value={dashboard.orders || 0} />
        <Metric label="Revenue" value={`₹${Math.round(dashboard.revenue || 0)}`} />
        <Metric label="Commission" value={`₹${Math.round(dashboard.commission || 0)}`} />
        <Metric label="Earnings" value={`₹${Math.round(dashboard.earnings || 0)}`} />
      </View>
    </Screen>
  );
}

function Metric({ label, value }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '900'
  },
  shop: {
    color: colors.muted,
    marginTop: 4,
    marginBottom: 16,
    textTransform: 'capitalize'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12
  },
  metric: {
    width: '47%',
    backgroundColor: colors.surface,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16
  },
  metricValue: {
    color: colors.primaryDark,
    fontSize: 24,
    fontWeight: '900'
  },
  metricLabel: {
    color: colors.muted,
    marginTop: 5,
    fontWeight: '700'
  }
});
