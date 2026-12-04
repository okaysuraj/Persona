import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

const Preferences = createContext({
  reduceMotion: false,
  reduceTransparency: false,
  highContrast: false,
});

export function InterfacePreferences({ children }: { children: ReactNode }) {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  useEffect(() => {
    let active = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => {
      if (active) setReduceMotion(value);
    });
    const subscriptions = [
      AccessibilityInfo.addEventListener(
        'reduceMotionChanged',
        setReduceMotion,
      ),
    ];
    if (Platform.OS === 'ios') {
      void AccessibilityInfo.isReduceTransparencyEnabled().then((value) => {
        if (active) setReduceTransparency(value);
      });
      subscriptions.push(
        AccessibilityInfo.addEventListener(
          'reduceTransparencyChanged',
          setReduceTransparency,
        ),
      );
      void AccessibilityInfo.isDarkerSystemColorsEnabled().then((value) => {
        if (active) setHighContrast(value);
      });
      subscriptions.push(
        AccessibilityInfo.addEventListener(
          'darkerSystemColorsChanged',
          setHighContrast,
        ),
      );
    } else if (Platform.OS === 'android') {
      void AccessibilityInfo.isHighTextContrastEnabled().then((value) => {
        if (active) setHighContrast(value);
      });
      subscriptions.push(
        AccessibilityInfo.addEventListener(
          'highTextContrastChanged',
          setHighContrast,
        ),
      );
    }
    const media =
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      window.matchMedia
        ? ([
            [
              window.matchMedia('(prefers-reduced-motion: reduce)'),
              setReduceMotion,
            ],
            [
              window.matchMedia('(prefers-reduced-transparency: reduce)'),
              setReduceTransparency,
            ],
            [window.matchMedia('(prefers-contrast: more)'), setHighContrast],
          ] as const)
        : [];
    const cleanups = media.map(([query, update]) => {
      const sync = () => update(query.matches);
      sync();
      query.addEventListener('change', sync);
      return () => query.removeEventListener('change', sync);
    });
    return () => {
      active = false;
      subscriptions.forEach((s) => s.remove());
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);
  return (
    <Preferences.Provider
      value={{ reduceMotion, reduceTransparency, highContrast }}
    >
      {children}
    </Preferences.Provider>
  );
}

export const useInterfacePreferences = () => useContext(Preferences);
