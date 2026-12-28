import { ActivityIndicator, Pressable, StyleSheet, Text, type PressableProps } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppButtonVariant = 'primary' | 'secondary' | 'outline' | 'disabled';

export type AppButtonProps = Omit<PressableProps, 'children' | 'style' | 'disabled'> & {
  title: string;
  variant?: AppButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
};

export function AppButton({
  title,
  variant = 'primary',
  loading = false,
  disabled = false,
  fullWidth = false,
  ...pressableProps
}: AppButtonProps) {
  const { theme } = useAppTheme();
  const isDisabled = disabled || loading || variant === 'disabled';
  const palette = theme.colors;
  const buttonColors = variant === 'primary'
    ? { backgroundColor: palette.primary, borderColor: palette.primary, foregroundColor: palette.primaryText }
    : variant === 'secondary'
      ? { backgroundColor: palette.secondary, borderColor: palette.secondary, foregroundColor: palette.secondaryText }
      : variant === 'outline'
        ? { backgroundColor: 'transparent', borderColor: palette.border, foregroundColor: palette.text }
        : { backgroundColor: palette.disabled, borderColor: palette.disabled, foregroundColor: palette.disabledText };

  return (
    <Pressable
      {...pressableProps}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: buttonColors.backgroundColor, borderColor: buttonColors.borderColor },
        fullWidth && styles.fullWidth,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={buttonColors.foregroundColor} size="small" />
      ) : (
        <Text style={[styles.title, { color: buttonColors.foregroundColor }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 44, minWidth: 104, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center' },
  fullWidth: { alignSelf: 'stretch' },
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  title: { fontSize: 14, fontWeight: '700' },
});
