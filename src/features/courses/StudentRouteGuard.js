import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '../auth/AuthProvider';

export function StudentRouteGuard({ children }) {
  const { isReady, isAuthenticated, portal } = useAuth();

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated) {
      router.replace('/portal/student');
    } else if (portal !== 'student') {
      router.replace(portal ? `/portal/${portal}` : '/portal/student');
    }
  }, [isAuthenticated, isReady, portal]);

  if (!isReady || !isAuthenticated || portal !== 'student') {
    return <View style={styles.loading}><ActivityIndicator size="small" color="#236BAA" /></View>;
  }

  return children;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F5F8FC' },
});
