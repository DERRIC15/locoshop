import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function EmptyState({ title, message }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center'
  },
  title: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 6
  },
  message: {
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20
  }
});
