import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  style,
  iconLeft,
  iconRight
}) {
  const isSecondary = variant === 'secondary';
  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';

  const getVariantStyle = () => {
    if (isSecondary) return styles.secondary;
    if (isOutline) return styles.outline;
    if (isGhost) return styles.ghost;
    return styles.primary;
  };

  const getTextStyle = () => {
    if (isSecondary) return styles.secondaryText;
    if (isOutline) return styles.outlineText;
    if (isGhost) return styles.ghostText;
    return styles.primaryText;
  };

  const getSizeStyle = () => {
    if (size === 'sm') return styles.sizeSm;
    if (size === 'lg') return styles.sizeLg;
    return styles.sizeMd;
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        getVariantStyle(),
        getSizeStyle(),
        (disabled || loading) && styles.disabled,
        pressed && styles.pressed,
        style
      ]}
    >
      <View style={styles.content}>
        {iconLeft && <View style={styles.iconLeft}>{iconLeft}</View>}
        {loading ? (
          <ActivityIndicator
            color={(isOutline || isGhost || isSecondary) ? colors.primary : colors.surface}
            size="small"
          />
        ) : (
          <Text style={[styles.text, getTextStyle(), size === 'sm' && styles.textSm]}>
            {title}
          </Text>
        )}
        {iconRight && <View style={styles.iconRight}>{iconRight}</View>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: spacing.borderRadius.xl, // Modern high-radius
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Variants
  primary: {
    backgroundColor: colors.primary,
    // Modern soft shadow for depth
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  secondary: {
    backgroundColor: colors.secondaryLight,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  // Sizes
  sizeSm: {
    minHeight: 36,
    paddingHorizontal: 12,
  },
  sizeMd: {
    minHeight: 52,
    paddingHorizontal: 24,
  },
  sizeLg: {
    minHeight: 60,
    paddingHorizontal: 32,
  },
  // State
  disabled: {
    opacity: 0.4,
    shadowOpacity: 0,
    elevation: 0,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }], // Modern "click" feedback
  },
  // Text Styles
  text: {
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: -0.2,
  },
  textSm: {
    fontSize: 14,
  },
  primaryText: {
    color: colors.surface,
  },
  secondaryText: {
    color: colors.secondary,
  },
  outlineText: {
    color: colors.ink,
  },
  ghostText: {
    color: colors.slate,
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  }
});
