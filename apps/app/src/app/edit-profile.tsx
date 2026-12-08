import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, Stack, useFocusEffect } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { toast } from 'sonner-native';
import { Mail, MessageCircle, NotebookPen, Phone, UserRound, UsersRound } from 'lucide-react-native';

import { useTheme } from '@/hooks/use-theme';
import { isValidEmail, isValidPhone } from '@/screens/auth/validation';
import { CountRing } from '@/screens/edit-profile/components/count-ring';
import { EditedDot, Field, fieldStyles } from '@/screens/edit-profile/components/field';
import { PhoneStatus, type PhoneCheck } from '@/screens/edit-profile/components/phone-status';
import { PhotoSheet } from '@/screens/edit-profile/components/photo-sheet';
import { PreferenceChips } from '@/screens/edit-profile/components/preference-chips';
import { ProfileHero } from '@/screens/edit-profile/components/profile-hero';
import { SaveButton, type SaveState } from '@/screens/edit-profile/components/save-button';
import { Toggle } from '@/screens/edit-profile/components/toggle';
import { NOTES_LIMIT } from '@/screens/edit-profile/constants';
import { useAppStore, type User } from '@/store/app-store';

const BAR = 48;

type Profile = User;

const tidy = (p: Profile): Profile => ({ ...p, name: p.name.trim(), email: p.email.trim(), notes: p.notes.trim() });
const enter = (delay: number) => FadeInDown.delay(delay).duration(420);
const PICKER: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8 };

export default function EditProfileScreen() {
  const { user } = useAppStore();
  if (!user) return <Redirect href="/login" />;
  return <EditProfile user={user} />;
}

function EditProfile({ user }: { user: User }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { updateUser, signOut } = useAppStore();
  const navH = insets.top + BAR;

  // The store is the baseline; `draft` is what is on screen.
  const saved: Profile = user;
  const [draft, setDraft] = useState<Profile>(saved);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [photoSheet, setPhotoSheet] = useState(false);
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; phone?: boolean }>({});

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const now = tidy(draft);
  const changed = (Object.keys(saved) as (keyof Profile)[]).filter((k) => now[k] !== saved[k]);
  const dirty = changed.length > 0;
  const isChanged = (k: keyof Profile) => changed.includes(k);

  const phone = draft.phone;
  const phoneCheck: PhoneCheck = phone === user.phone ? 'verified' : phone.length < 10 ? 'short' : isValidPhone(phone) ? 'otp' : 'invalid';

  const nameProblem = now.name ? null : 'Add your name so professionals know who to ask for.';
  const emailProblem = !now.email || isValidEmail(now.email) ? null : 'Enter a full email, like priya@example.com';
  const phoneProblem = phoneCheck === 'short' || phoneCheck === 'invalid' ? 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.' : null;
  const valid = !nameProblem && !emailProblem && !phoneProblem;

  // ponytail: no profile API yet, so saving writes the store after a short wait; send PATCH /me here,
  // and upload `avatar` (a local file URI) to your storage first.
  const commit = (p: Profile) => {
    setSaveState('saving');
    later(() => {
      updateUser(p);
      setSaveState('saved');
      // The toast lives in the root layout, so it stays up after we leave.
      toast.success('Profile saved', { description: 'Professionals will see your updated details on your next booking.' });
      later(() => router.back(), 700);
    }, 900);
  };

  // A new number is the login, so it is confirmed by OTP first. When verify sends us back with it in the store, save the rest.
  // The ref is cleared on first use, so re-running this on later renders does nothing.
  const afterOtp = useRef<Profile | null>(null);
  useFocusEffect(() => {
    const p = afterOtp.current;
    if (!p) return;
    afterOtp.current = null;
    if (user.phone === p.phone) commit(p);
  });

  const nudge = useSharedValue(0);
  const save = () => {
    if (!dirty || saveState !== 'idle') return;
    if (!valid) {
      setTouched({ name: true, email: true, phone: true });
      nudge.set(withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 60 }), withTiming(-4, { duration: 60 }), withTiming(0, { duration: 50 })));
      return;
    }
    if (now.phone !== user.phone) {
      afterOtp.current = now;
      router.push({ pathname: '/verify', params: { phone: now.phone, change: '1' } });
      return;
    }
    commit(now);
  };

  const cancel = () => {
    if (!dirty) return router.back();
    const n = changed.length;
    Alert.alert('Discard changes?', `You have ${n} unsaved ${n === 1 ? 'change' : 'changes'}. ${n === 1 ? 'It' : 'They'} will be lost if you leave now.`, [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const pickPhoto = async (camera: boolean) => {
    setPhotoSheet(false);
    // Let the sheet's modal finish closing; iOS can't present the picker over a closing modal.
    await new Promise((r) => setTimeout(r, 300));
    if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
      Alert.alert('Camera access is off', 'Allow camera access in Settings to take a profile photo.');
      return;
    }
    const res = camera ? await ImagePicker.launchCameraAsync(PICKER) : await ImagePicker.launchImageLibraryAsync(PICKER);
    if (!res.canceled) set('avatar', res.assets[0].uri);
  };

  // ponytail: signs out only; call your account deletion API first.
  const deleteAccount = () =>
    Alert.alert('Delete account?', 'Your bookings, addresses and saved professionals are removed. This can’t be undone.', [
      { text: 'Keep account', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          // ponytail: the backend has no delete-account API yet, so this only logs out.
          void signOut().then(() => {
            router.dismissAll();
            router.replace('/login');
          });
        },
      },
    ]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const hairline = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.get(), [0, 16], [0, 1], 'clamp') }));

  const card = [styles.card, { borderColor: theme.line, backgroundColor: theme.surface }];

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.screen, { backgroundColor: theme.bg }]}>
      {/* No swipe-back while there are unsaved edits; Cancel asks first. */}
      <Stack.Screen options={{ gestureEnabled: !dirty }} />

      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: navH, paddingBottom: insets.bottom + 26 }}
      >
        <Animated.View entering={FadeIn.duration(360)}>
          <ProfileHero name={now.name} phone={phone} avatar={draft.avatar} onPhotoPress={() => setPhotoSheet(true)} />
        </Animated.View>

        {/* Contact */}
        <Animated.View entering={enter(60)} style={[card, styles.first]}>
          <Field
            icon={UserRound}
            label="Full name"
            value={draft.name}
            onChangeText={(v) => set('name', v.slice(0, 40))}
            changed={isChanged('name')}
            error={touched.name ? nameProblem : null}
            onBlurred={() => setTouched((t) => ({ ...t, name: true }))}
            autoCapitalize="words"
            autoComplete="name"
          />
          <Field
            icon={Phone}
            label="Mobile number"
            prefix="+91 "
            value={phone}
            onChangeText={(v) => {
              set('phone', v.replace(/\D/g, '').slice(0, 10));
              setTouched((t) => ({ ...t, phone: false }));
            }}
            changed={isChanged('phone')}
            trailing={<PhoneStatus check={phoneCheck} />}
            error={touched.phone ? phoneProblem : null}
            onBlurred={() => setTouched((t) => ({ ...t, phone: true }))}
            keyboardType="phone-pad"
            autoComplete="tel"
            maxLength={10}
          />
          <Field
            icon={Mail}
            label="Email (for invoices)"
            divider={false}
            value={draft.email}
            onChangeText={(v) => {
              set('email', v.replace(/\s/g, ''));
              setTouched((t) => ({ ...t, email: false }));
            }}
            changed={isChanged('email')}
            error={touched.email ? emailProblem : null}
            onBlurred={() => setTouched((t) => ({ ...t, email: true }))}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />
        </Animated.View>

        {/* Visits */}
        <Animated.View entering={enter(120)} style={[card, styles.next]}>
          <View style={styles.prefRow}>
            <View style={styles.prefHead}>
              <UsersRound size={20} color={theme.muted} strokeWidth={2} />
              <Text style={[styles.smallLabel, { color: theme.muted }]}>Preferred professional</Text>
              {isChanged('preference') ? <EditedDot /> : null}
            </View>
            <PreferenceChips value={draft.preference} onChange={(v) => set('preference', v)} />
          </View>
          <View style={[fieldStyles.divider, { backgroundColor: theme.line }]} />
          <Field
            icon={NotebookPen}
            label="Notes for professionals"
            grow
            divider={false}
            value={draft.notes}
            onChangeText={(v) => set('notes', v.slice(0, NOTES_LIMIT))}
            maxLength={NOTES_LIMIT}
            changed={isChanged('notes')}
            footer={<CountRing count={draft.notes.length} />}
          />
        </Animated.View>

        {/* Updates */}
        <Animated.View entering={enter(180)} style={[card, styles.next]}>
          <Pressable role="switch" aria-checked={draft.whatsapp} aria-label="Booking updates on WhatsApp" onPress={() => set('whatsapp', !draft.whatsapp)} style={styles.switchRow}>
            <MessageCircle size={20} color={draft.whatsapp ? theme.primary : theme.muted} strokeWidth={2} />
            <View style={styles.flex}>
              <View style={styles.inline}>
                <Text style={[styles.switchTitle, { color: theme.fg }]}>Updates on WhatsApp</Text>
                {isChanged('whatsapp') ? <EditedDot /> : null}
              </View>
              <Text style={[styles.switchHint, { color: theme.muted }]}>Booking confirmations, professional details and the OTP to start the job.</Text>
            </View>
            <Toggle on={draft.whatsapp} />
          </Pressable>
        </Animated.View>

        <Animated.View entering={enter(240)} style={styles.delete}>
          <Pressable role="button" aria-label="Delete account" hitSlop={8} onPress={deleteAccount} style={({ pressed }) => [styles.deleteButton, { opacity: pressed ? 0.5 : 1 }]}>
            <Text style={[styles.deleteLabel, { color: theme.danger }]}>Delete account</Text>
          </Pressable>
          <Text style={[styles.deleteNote, { color: theme.faint }]}>Your bookings, addresses and saved professionals are removed.</Text>
        </Animated.View>
      </Animated.ScrollView>

      {/* Header: opaque, under the status bar. */}
      <View style={[styles.header, { paddingTop: insets.top, backgroundColor: theme.bg }]}>
        <View style={styles.headerBar}>
          <View pointerEvents="none" style={styles.titleSlot}>
            <Text role="heading" style={[styles.title, { color: theme.fg }]}>
              Edit profile
            </Text>
          </View>
          <Pressable role="button" aria-label="Cancel" hitSlop={10} onPress={cancel} style={({ pressed }) => [styles.cancel, { opacity: pressed ? 0.5 : 1 }]}>
            <Text style={[styles.cancelLabel, { color: theme.fg }]}>Cancel</Text>
          </Pressable>
          <SaveButton ready={dirty && valid} dirty={dirty} state={saveState} nudge={nudge} onPress={save} />
        </View>
        <Animated.View style={[styles.rule, { backgroundColor: theme.line }, hairline]} />
      </View>

      <PhotoSheet
        open={photoSheet}
        hasPhoto={draft.avatar !== null}
        onClose={() => setPhotoSheet(false)}
        onTake={() => pickPhoto(true)}
        onLibrary={() => pickPhoto(false)}
        onRemove={() => {
          set('avatar', null);
          setPhotoSheet(false);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  inline: { flexDirection: 'row', alignItems: 'center' },

  header: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  headerBar: { height: BAR, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16 },
  titleSlot: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
  cancel: { height: 34, justifyContent: 'center' },
  cancelLabel: { fontSize: 16 },
  rule: { height: StyleSheet.hairlineWidth },

  card: { marginHorizontal: 16, borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  first: { marginTop: 16 },
  next: { marginTop: 12 },

  smallLabel: { fontSize: 13, fontWeight: '500' },
  prefRow: { paddingLeft: 17, paddingRight: 14, paddingVertical: 14 },
  prefHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },

  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 17, paddingRight: 14, paddingVertical: 13 },
  switchTitle: { fontSize: 16, fontWeight: '600' },
  switchHint: { fontSize: 13, lineHeight: 18, marginTop: 1 },

  delete: { alignItems: 'center', marginTop: 12, paddingHorizontal: 48 },
  deleteButton: { paddingVertical: 6, paddingHorizontal: 12 },
  deleteLabel: { fontSize: 15, fontWeight: '600' },
  deleteNote: { fontSize: 12.5, marginTop: 2, textAlign: 'center' },
});
