import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Colors } from '../src/constants/theme';
import { useAuthStore } from '../src/store/authStore';
import {
  InterfacePreferences,
  useInterfacePreferences,
} from '../src/components/common/InterfacePreferences';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <InterfacePreferences>
        <Navigation />
      </InterfacePreferences>
    </SafeAreaProvider>
  );
}

function Navigation() {
  const { reduceMotion } = useInterfacePreferences();
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const token = useAuthStore((state) => state.token);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (!isInitialized) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!token && !inAuthGroup) {
      router.replace('/(auth)/login');
    } else if (token && inAuthGroup) {
      router.replace('/(tabs)');
    }
  }, [isInitialized, token, segments]);

  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: Colors.background,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
          animation: reduceMotion ? 'fade' : 'slide_from_right',
          gestureEnabled: true,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/login" options={{ headerShown: false }} />
        <Stack.Screen name="(auth)/register" options={{ headerShown: false }} />
        <Stack.Screen
          name="call/[id]"
          options={{
            presentation: 'fullScreenModal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="persona/create"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="stories"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="telemetry"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="letters"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="together"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="lounge"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="cbt"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
        <Stack.Screen
          name="lifesim"
          options={{
            presentation: 'modal',
            animation: reduceMotion ? 'fade' : 'slide_from_bottom',
          }}
        />
      </Stack>
    </>
  );
}
