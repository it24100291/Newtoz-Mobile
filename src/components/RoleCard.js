import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function RoleCard({ role, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Continue as ${role.label}`}
      onPress={onPress}
      style={({ pressed }) => [styles.card, { backgroundColor: role.tint, borderColor: `${role.accent}55` }, pressed && styles.pressed]}
    >
      <View style={styles.artFrame}>
        <Image source={role.image} style={styles.art} contentFit="contain" accessibilityLabel={`${role.label} portal illustration`} />
      </View>
      <View style={styles.content}>
        <View style={[styles.iconBox, { backgroundColor: `${role.accent}1A` }]}>
          <MaterialCommunityIcons name={role.icon} size={22} color={role.accent} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{role.label}</Text>
          <Text style={styles.subtitle}>{role.detail}</Text>
        </View>
        <View style={[styles.arrow, { backgroundColor: role.accent }]}>
          <MaterialCommunityIcons name="arrow-right" size={19} color={colors.paper} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { minHeight: 138, borderWidth: 1.5, borderRadius: 24, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  pressed: { opacity: 0.88, transform: [{ scale: 0.99 }] },
  artFrame: { width: 88, height: 104, borderRadius: 18, backgroundColor: '#FFFFFFAA', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  art: { width: 82, height: 96 },
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  iconBox: { width: 34, height: 34, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  arrow: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
