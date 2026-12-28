import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppToastVariant = 'success' | 'error' | 'warning' | 'information';

export type AppToastProps = {
  message: string;
  variant?: AppToastVariant;
  visible?: boolean;
  autoDismissMs?: number;
  onDismiss: () => void;
  title?: string;
};

const variantMeta: Record<AppToastVariant, { token: 'success' | 'error' | 'warning' | 'info'; marker: string; defaultTitle: string }> = {
  success: { token: 'success', marker: '✓', defaultTitle: 'Success' },
  error: { token: 'error', marker: '!', defaultTitle: 'Error' },
  warning: { token: 'warning', marker: '!', defaultTitle: 'Warning' },
  information: { token: 'info', marker: 'i', defaultTitle: 'Information' },
};

export function AppToast({
  message,
  variant = 'information',
  visible = true,
  autoDismissMs = 4000,
  onDismiss,
  title,
}: AppToastProps) {
  const { theme } = useAppTheme();
  const meta = variantMeta[variant];

  useEffect(() => {
    if (!visible || autoDismissMs <= 0) return undefined;
    const timeout = setTimeout(onDismiss, autoDismissMs);
    return () => clearTimeout(timeout);
  }, [autoDismissMs, onDismiss, visible]);

  if (!visible) return null;

  const color = theme.colors[meta.token];
  const surface = theme.colors[`${meta.token}Surface` as 'successSurface' | 'errorSurface' | 'warningSurface' | 'infoSurface'];

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.toast, { backgroundColor: surface, borderColor: color, borderRadius: theme.radii.md }]}
    >
      <View style={[styles.marker, { backgroundColor: color }]}><Text style={[styles.markerText, { color: theme.colors.surface }]}>{meta.marker}</Text></View>
      <View style={styles.copy}>
        <Text style={[styles.title, { color: theme.colors.text }]}>{title ?? meta.defaultTitle}</Text>
        <Text style={[styles.message, { color: theme.colors.textMuted }]}>{message}</Text>
      </View>
      <Pressable onPress={onDismiss} accessibilityRole="button" accessibilityLabel="Dismiss notification" hitSlop={8} style={styles.dismiss}>
        <Text style={[styles.dismissText, { color: theme.colors.textMuted }]}>×</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: { minHeight: 66, borderWidth: 1, paddingVertical: 11, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  marker: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  markerText: { fontSize: 13, fontWeight: '900' },
  copy: { flex: 1, gap: 2 },
  title: { fontSize: 13, fontWeight: '800' },
  message: { fontSize: 12, lineHeight: 17 },
  dismiss: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  dismissText: { fontSize: 24, lineHeight: 27 },
});
