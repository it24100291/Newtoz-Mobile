import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppCardVariant = 'basic' | 'information' | 'summary';

export type AppCardProps = {
  variant?: AppCardVariant;
  title: string;
  description?: string;
  value?: string | number;
  footnote?: string;
  accessory?: ReactNode;
  children?: ReactNode;
};

export function AppCard({ variant = 'basic', title, description, value, footnote, accessory, children }: AppCardProps) {
  const { theme } = useAppTheme();
  const { colors, radii, spacing, typography } = theme;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radii.lg, padding: spacing.lg }]}>
      {variant === 'summary' ? (
        <>
          <View style={styles.summaryHeader}>
            <Text style={[styles.title, { color: colors.text, fontSize: typography.body }]}>{title}</Text>
            {accessory}
          </View>
          {value !== undefined && <Text style={[styles.value, { color: colors.text, fontSize: typography.display }]}>{value}</Text>}
          {footnote && <Text style={[styles.description, { color: colors.textMuted, fontSize: typography.caption }]}>{footnote}</Text>}
        </>
      ) : (
        <>
          <View style={styles.headingRow}>
            {variant === 'information' && <View style={[styles.infoMarker, { backgroundColor: colors.infoSurface }]}><Text style={[styles.infoMarkerText, { color: colors.info }]}>i</Text></View>}
            <Text style={[styles.title, { color: colors.text, fontSize: typography.title }]}>{title}</Text>
            {accessory}
          </View>
          {description && <Text style={[styles.description, { color: colors.textMuted, fontSize: typography.body }]}>{description}</Text>}
          {children}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, gap: 10 },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  summaryHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontWeight: '700', flex: 1 },
  description: { lineHeight: 20 },
  value: { fontWeight: '800', letterSpacing: -0.5 },
  infoMarker: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  infoMarkerText: { fontSize: 14, fontWeight: '800' },
});
