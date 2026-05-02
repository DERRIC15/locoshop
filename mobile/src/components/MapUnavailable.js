import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function MapUnavailable({ style }) {
  return (
    <View style={[styles.container, style]}>
      <Text style={styles.title}>Map unavailable</Text>
      <Text style={styles.message}>Add a Google Maps Android API key to enable live maps.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 180,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18
  },
  title: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '900',
    marginBottom: 6
  },
  message: {
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20
  }
});
