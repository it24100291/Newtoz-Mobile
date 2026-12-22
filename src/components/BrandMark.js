import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export function BrandMark() {
  return (
    <View style={styles.row} accessibilityRole="image" accessibilityLabel="Newtoz">
      <Image source={require('../../assets/images/tozy-icon.avif')} style={styles.icon} contentFit="contain" />
      <Text style={styles.wordmark}>Newtoz</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  icon: { width: 42, height: 42 },
  wordmark: { color: colors.navy, fontSize: 23, fontWeight: '800', letterSpacing: -0.8 },
});
