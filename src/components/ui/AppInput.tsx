import { useState } from 'react';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppInputVariant = 'text' | 'password' | 'search';

export type AppInputProps = Omit<TextInputProps, 'style' | 'editable' | 'placeholder' | 'secureTextEntry'> & {
  label: string;
  placeholder: string;
  variant?: AppInputVariant;
  errorMessage?: string;
  disabled?: boolean;
  containerStyle?: ViewStyle;
};

export function AppInput({
  label,
  placeholder,
  variant = 'text',
  errorMessage,
  disabled = false,
  containerStyle,
  ...inputProps
}: AppInputProps) {
  const { theme } = useAppTheme();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const { colors, radii, typography } = theme;
  const hasError = Boolean(errorMessage);
  const isPassword = variant === 'password';
  const isSearch = variant === 'search';

  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.label, { color: colors.text, fontSize: typography.caption }]}>{label}</Text>
      <View
        style={[
          styles.inputFrame,
          {
            backgroundColor: disabled ? colors.surfaceMuted : colors.surface,
            borderColor: hasError ? colors.error : colors.border,
            borderRadius: radii.md,
          },
        ]}
      >
        {isSearch && <MaterialCommunityIcons name="magnify" size={21} color={colors.textMuted} accessibilityElementsHidden />}
        <TextInput
          {...inputProps}
          accessibilityLabel={label}
          editable={!disabled}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          secureTextEntry={isPassword && !passwordVisible}
          style={[styles.input, { color: colors.text, fontSize: typography.body }]}
          underlineColorAndroid="transparent"
        />
        {isPassword && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Hide password' : 'Show password'}
            onPress={() => setPasswordVisible((visible) => !visible)}
            disabled={disabled}
            hitSlop={8}
          >
            <Text style={[styles.actionText, { color: colors.primary }]}>{passwordVisible ? 'Hide' : 'Show'}</Text>
          </Pressable>
        )}
      </View>
      {hasError && <Text accessibilityRole="alert" style={[styles.errorText, { color: colors.error, fontSize: typography.caption }]}>{errorMessage}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontWeight: '700' },
  inputFrame: { minHeight: 48, borderWidth: 1, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minWidth: 0, paddingVertical: 10 },
  actionText: { fontSize: 12, fontWeight: '700' },
  errorText: { lineHeight: 17 },
});
