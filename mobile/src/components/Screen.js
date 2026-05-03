import { ScrollView, StyleSheet, View, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export function Screen({
  children,
  scroll = true,
  style,
  refreshControl,
  withPadding = true,
  backgroundColor = colors.background,
  statusBarStyle = 'dark'
}) {
  const content = (
    <View style={[
      styles.content,
      withPadding && styles.padding,
      style
    ]}>
      {children}
    </View>
  );

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor }]} edges={['top', 'left', 'right']}>
      <StatusBar barStyle={statusBarStyle === 'dark' ? 'dark-content' : 'light-content'} />
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          refreshControl={refreshControl}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {content}
        </ScrollView>
      ) : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flexGrow: 1,
  },
  padding: {
    paddingHorizontal: spacing.gutter,
    paddingVertical: spacing.md,
  }
});
