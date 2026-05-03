import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, Animated } from 'react-native';
import { colors } from '../theme/colors';
import { spacing } from '../theme/spacing';

export function Input({
  label,
  value,
  onChangeText,
  keyboardType,
  secureTextEntry,
  placeholder,
  multiline,
  iconLeft,
  error
}) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={[styles.label, isFocused && styles.labelFocused]}>{label}</Text>}
      <View style={[
        styles.inputContainer,
        isFocused && styles.inputFocused,
        error && styles.inputError,
        multiline && styles.multilineContainer
      ]}>
        {iconLeft && <View style={styles.iconLeft}>{iconLeft}</View>}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          multiline={multiline}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[
            styles.input,
            multiline && styles.multiline,
            { color: colors.ink }
          ]}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
    marginBottom: 20,
  },
  label: {
    color: colors.slate,
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 4,
  },
  labelFocused: {
    color: colors.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 56,
    borderRadius: spacing.borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    // Subtle shadow for modern look
    shadowColor: colors.ink,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  inputFocused: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight + '20', // Very subtle tint
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  inputError: {
    borderColor: colors.danger,
  },
  iconLeft: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontWeight: '500',
  },
  multilineContainer: {
    alignItems: 'flex-start',
    paddingTop: 12,
    minHeight: 120,
  },
  multiline: {
    textAlignVertical: 'top',
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
    marginTop: 2,
  }
});
