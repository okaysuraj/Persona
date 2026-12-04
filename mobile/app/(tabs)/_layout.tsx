import { Tabs } from 'expo-router';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../src/constants/theme';
import { Material } from '../../src/components/common/Material';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        sceneStyle: { backgroundColor: Colors.background },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: Math.max(insets.bottom, 12),
          height: 72,
          borderRadius: 28,
          borderTopWidth: 0,
          backgroundColor: 'transparent',
          paddingTop: 10,
          paddingBottom: 8,
          elevation: 0,
          marginHorizontal: 0,
        },
        tabBarBackground: () => (
          <Material style={[StyleSheet.absoluteFill, { borderRadius: 28 }]} />
        ),
        tabBarLabelStyle: {
          fontSize: width < 360 ? 10 : 11,
          fontWeight: '600',
          letterSpacing: 0.1,
          marginTop: 3,
          marginHorizontal: 0,
        },
        tabBarItemStyle: { borderRadius: 20, paddingHorizontal: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Companions',
          tabBarAccessibilityLabel: 'Companions',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              accessible={false}
              aria-hidden
              name={focused ? 'people' : 'people-outline'}
              size={23}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="chat"
        options={{
          title: 'Chat',
          tabBarAccessibilityLabel: 'Chat',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              accessible={false}
              aria-hidden
              name={focused ? 'chatbubble' : 'chatbubble-outline'}
              size={22}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="memory"
        options={{
          title: 'Memories',
          tabBarAccessibilityLabel: 'Memories',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              accessible={false}
              aria-hidden
              name={focused ? 'albums' : 'albums-outline'}
              size={23}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="gallery"
        options={{
          title: 'Photos',
          tabBarAccessibilityLabel: 'Photos',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              accessible={false}
              aria-hidden
              name={focused ? 'images' : 'images-outline'}
              size={23}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
