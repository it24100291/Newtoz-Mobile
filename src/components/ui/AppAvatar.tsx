import { useState } from 'react';
import { Image, StyleSheet, Text, View, type ImageSourcePropType, type ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme/ThemeProvider';

export type AppAvatarProps = {
  name: string;
  source?: ImageSourcePropType;
  initials?: string;
  size?: number;
  style?: ViewStyle;
};

function getInitials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || '?';
}

export function AppAvatar({ name, source, initials, size = 44, style }: AppAvatarProps) {
  const { theme } = useAppTheme();
  const [failedSource, setFailedSource] = useState<ImageSourcePropType | undefined>();

  const imageVisible = Boolean(source) && failedSource !== source;
  const radius = size / 2;

  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={`${name} avatar`}
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: radius, backgroundColor: theme.colors.secondary, borderColor: theme.colors.border },
        style,
      ]}
    >
      {imageVisible && source ? (
        <Image source={source} onError={() => setFailedSource(source)} resizeMode="cover" style={{ width: size, height: size, borderRadius: radius }} />
      ) : (
        <Text style={[styles.initials, { color: theme.colors.secondaryText, fontSize: Math.max(12, size * 0.32) }]}>{initials?.trim() || getInitials(name)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: { overflow: 'hidden', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  initials: { fontWeight: '800' },
});
