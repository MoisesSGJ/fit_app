import { Stack } from 'expo-router';

import { AuthGuard } from '@/components/AuthGuard';
import { AuthProvider } from '@/hooks/AuthProvider';

export default function RootLayout() {
  return (
    <AuthProvider>
      <AuthGuard />

      <Stack
        screenOptions={{
          headerShown: false,
        }}
      />
    </AuthProvider>
  );
}