import { useEffect, useRef, useState } from 'react';
import { goBack } from '@/components/shared/ui/screen-header';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeInDown, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, router, Stack } from 'expo-router';
import { useMutation, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner-native';
import { LogOut, Mail, MessageCircle, NotebookPen, Phone, UserRound, UsersRound } from 'lucide-react-native';

import { ConfirmDialog } from '@/components/shared/ui/confirm-dialog';
import { AppearancePicker } from '@/components/shared/appearance-picker';

import { useTheme } from '@/lib/shared/use-theme';
import { pickImage } from '@/lib/shared/image';
import { rpc } from '@/lib/shared/rpc';
import { isValidEmail, isValidPhone } from '@/components/shared/auth/validation';
import { CountRing } from '@/components/user/edit-profile/count-ring';
import { EditedDot, Field, fieldStyles } from '@/components/user/edit-profile/field';
import { PhoneStatus, type PhoneCheck } from '@/components/user/edit-profile/phone-status';
import { PhotoSheet } from '@/components/user/edit-profile/photo-sheet';
import { PreferenceChips } from '@/components/user/edit-profile/preference-chips';
import { ProfileHero } from '@/components/user/edit-profile/profile-hero';
import { SaveButton, type SaveState } from '@/components/user/edit-profile/save-button';
import { Toggle } from '@/components/shared/toggle';
import { NOTES_LIMIT } from '@/components/user/edit-profile/constants';
import { useAppStore, type User } from '@/lib/shared/app-store';

const BAR = 48;

type Profile = User;

const tidy = (p: Profile): Profile => ({ ...p, name: p.name.trim(), email: p.email.trim(), notes: p.notes.trim() });
const enter = (delay: number) => FadeInDown.delay(delay).duration(420);

export default function EditProfileScreen() {
  const { user } = useAppStore();
  if (!user) return <Redirect href="/login" />;
  return <EditProfile user={user} />;
}

function EditProfile({ user }: { user: User }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { updateUser, refreshUser, signOut } = useAppStore();
  const profile = useQuery(rpc.customerProfiles.getMy.queryOptions());
  const update = useMutation(rpc.customerProfiles.update.mutationOptions());
  const navH = insets.top + BAR;

  // The store is the baseline; `draft` is what is on screen.
  const saved: Profile = user;
  const [draft, setDraft] = useState<Profile>(saved);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [photoSheet, setPhotoSheet] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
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

  // Name, phone and photo go to customerProfiles.update (a new photo as a data URL); the rest stays on this phone.
  // ponytail: email is the login in better-auth and has no change API here, so it is read-only.
  const commit = (p: Profile) => {
    if (!profile.data) return;
    setSaveState('saving');
    update.mutate(
      { id: profile.data.id, name: p.name, phone: p.phone || null, ...(p.avatar !== saved.avatar ? { image: p.avatar } : {}) },
      {
        onSuccess: () => {
          updateUser({ preference: p.preference, notes: p.notes, whatsapp: p.whatsapp });
          refreshUser();
          setSaveState('saved');
          // The toast lives in the root layout, so it stays up after we leave.
          toast.success('Profile saved', { description: 'Professionals will see your updated details on your next booking.' });
          later(goBack, 700);
        },
        onError: () => setSaveState('idle'),
      },
    );
  };

  const nudge = useSharedValue(0);
  const save = () => {
    if (!dirty || saveState !== 'idle') return;
    if (!valid) {
      setTouched({ name: true, email: true, phone: true });
      nudge.set(withSequence(withTiming(-6, { duration: 50 }), withTiming(6, { duration: 60 }), withTiming(-4, { duration: 60 }), withTiming(0, { duration: 50 })));
      return;
    }
    commit(now);
  };

  const cancel = () => {
    if (!dirty) return goBack();
    const n = changed.length;
    Alert.alert('Discard changes?', `You have ${n} unsaved ${n === 1 ? 'change' : 'changes'}. ${n === 1 ? 'It' : 'They'} will be lost if you leave now.`, [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: goBack },
    ]);
  };

  const pickPhoto = async (camera: boolean) => {
    setPhotoSheet(false);
    // Let the sheet's modal finish closing; iOS can't present the picker over a closing modal.
    await new Promise((r) => setTimeout(r, 300));
    const photo = await pickImage({ camera, square: true });
    if (photo) set('avatar', photo);
  };

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const hairline = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.get(), [0, 16], [0, 1], 'clamp') }));

  // No border: a soft fill groups each card's rows.
  const card = [styles.card, { backgroundColor: theme.field }];

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.screen, { backgroundColor: theme.bg }]}>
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
            label="Email (your login)"
            divider={false}
            editable={false}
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
          <View style={[fieldStyles.divider, { backgroundColor: theme.bg }]} />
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

        {/* Applies at once; not part of the profile Save. */}
        <Animated.View entering={enter(180)} style={styles.appearance}>
          <AppearancePicker />
        </Animated.View>

        {/* Updates */}
        <Animated.View entering={enter(210)} style={[card, styles.next]}>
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
          <Pressable role="button" aria-label="Log out" hitSlop={8} onPress={() => setLoggingOut(true)} style={({ pressed }) => [styles.deleteButton, { opacity: pressed ? 0.5 : 1 }]}>
            <Text style={[styles.deleteLabel, { color: theme.danger }]}>Log out</Text>
          </Pressable>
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

      <ConfirmDialog
        open={loggingOut}
        onClose={() => setLoggingOut(false)}
        onConfirm={() => {
          void signOut().then(() => {
            if (router.canDismiss()) router.dismissAll();
            router.replace('/login');
          });
        }}
        icon={LogOut}
        title="Log out?"
        message="Your cart will be cleared. You can log back in with your phone number any time."
        confirmLabel="Log out"
        cancelLabel="Stay logged in"
        danger
      />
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

  card: { marginHorizontal: 16, borderRadius: 20, overflow: 'hidden' },
  first: { marginTop: 16 },
  next: { marginTop: 12 },
  // Cards here sit 16 in from the edge; the picker has no card, so it gets the same inset.
  appearance: { marginTop: 24, marginBottom: 12, marginHorizontal: 16 },

  smallLabel: { fontSize: 13, fontWeight: '500' },
  prefRow: { paddingLeft: 17, paddingRight: 14, paddingVertical: 14 },
  prefHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },

  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 17, paddingRight: 14, paddingVertical: 13 },
  switchTitle: { fontSize: 16, fontWeight: '600' },
  switchHint: { fontSize: 13, lineHeight: 18, marginTop: 1 },

  delete: { alignItems: 'center', marginTop: 12, paddingHorizontal: 48 },
  deleteButton: { paddingVertical: 6, paddingHorizontal: 12 },
  deleteLabel: { fontSize: 15, fontWeight: '600' },
});
