import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { goBack } from '@/lib/navigation';
import { updateProfile } from '@/lib/profile';
import { exactTime, timeAgo } from '@/lib/time';
import { useToast } from '@/lib/toast';

/**
 * Reached from the header. Preferences that belong to the account rather than
 * the device, so they follow the person to every phone and browser.
 */
export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { user, token, refreshUser } = useAuth();
  const showToast = useToast();

  /*
   * Held here as well as on the user so the switch moves the moment it is
   * tapped, not a round trip later. `null` means "whatever the account says".
   */
  const [pending, setPending] = useState<boolean | null>(null);
  const exactTimes = pending ?? user?.show_exact_times ?? false;

  // A fixed moment fourteen minutes back, so both labels describe the same
  // thing and the person can see exactly what they are choosing between.
  const [sample] = useState(() => new Date(Date.now() - 14 * 60 * 1000).toISOString());

  async function toggleExactTimes(next: boolean) {
    if (!token) return;
    setPending(next);
    try {
      await updateProfile({ show_exact_times: next }, token);
      await refreshUser();
    } catch {
      showToast('Could not save that setting. Try again.');
    } finally {
      setPending(null);
    }
  }

  return (
    <View className="flex-1 bg-surface" style={{ paddingTop: insets.top }}>
      <View className="w-full max-w-[800px] flex-1 self-center px-4">
        <View className="flex-row items-center gap-2 pt-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => goBack()}
            hitSlop={8}
            className="-ml-2 p-2 active:opacity-60">
            <SymbolView
              name={{ ios: 'chevron.left', android: 'arrow_back', web: 'arrow_back' }}
              size={18}
              tintColor={Colors.light.text}
            />
          </Pressable>
          <Text className="font-heading-bold text-xl leading-7 text-ink">Settings</Text>
        </View>

        <Text className="pt-6 pb-2 font-heading-bold text-xs uppercase tracking-wider text-ink-muted">
          Display
        </Text>

        <View className="flex-row items-center gap-4 py-3">
          <View className="flex-1">
            <Text className="font-body-semibold text-[15px] leading-5 text-ink">
              Show exact date and time
            </Text>
            <Text className="font-sans text-sm leading-5 text-ink-muted">
              {exactTimes
                ? `Posts show "${exactTime(sample)}"`
                : `Posts show "${timeAgo(sample)}"`}
            </Text>
          </View>
          <Switch
            accessibilityLabel="Show exact date and time"
            value={exactTimes}
            onValueChange={(next) => void toggleExactTimes(next)}
            disabled={pending !== null}
            trackColor={{ true: Colors.light.primary }}
          />
        </View>
      </View>
    </View>
  );
}
