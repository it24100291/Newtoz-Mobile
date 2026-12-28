import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppBadgeVariant = 'neutral' | 'success' | 'error' | 'warning' | 'information';

export type AppBadgeProps = {
  label: string;
  variant?: AppBadgeVariant;
  style?: ViewStyle;
};

const badgeTokens: Record<AppBadgeVariant, { foreground: 'textMuted' | 'success' | 'error' | 'warning' | 'info'; background: 'neutralSurface' | 'successSurface' | 'errorSurface' | 'warningSurface' | 'infoSurface' }> = {
  neutral: { foreground: 'textMuted', background: 'neutralSurface' },
  success: { foreground: 'success', background: 'successSurface' },
  error: { foreground: 'error', background: 'errorSurface' },
  warning: { foreground: 'warning', background: 'warningSurface' },
  information: { foreground: 'info', background: 'infoSurface' },
};

export function AppBadge({ label, variant = 'neutral', style }: AppBadgeProps) {
  const { theme } = useAppTheme();
  const tokens = badgeTokens[variant];

  return (
    <View style={[styles.badge, { backgroundColor: theme.colors[tokens.background] }, style]}>
      <Text style={[styles.label, { color: theme.colors[tokens.foreground], fontSize: theme.typography.caption }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', minHeight: 25, paddingHorizontal: 10, borderRadius: 999, justifyContent: 'center' },
  label: { fontWeight: '700' },
});
