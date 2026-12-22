import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { KeyboardAvoidingView } from 'react-native-keyboard-controller';
import { toast } from 'sonner-native';

import { BottomBar } from '@/components/shared/ui/bottom-bar';
import { Button } from '@/components/shared/ui/button';
import { FieldsSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader, goBack } from '@/components/shared/ui/screen-header';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { useMyPartner, useUpdatePartner, type PartnerProfile } from '@/lib/partner';
import { cleanPhone, isValidPhone } from '@/components/shared/auth/validation';

export default function PartnerEditScreen() {
  const theme = useTheme();
  const p = useMyPartner().data;
  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="Personal details" />
      {p ? <Form p={p} /> : <FieldsSkeleton fields={5} />}
    </View>
  );
}

function Form({ p }: { p: PartnerProfile }) {
  const update = useUpdatePartner();
  const [fullName, setFullName] = useState(p.fullName);
  const [phone, setPhone] = useState(p.phone);
  const [alt, setAlt] = useState(p.alternatePhone ?? '');
  const [years, setYears] = useState(String(p.experienceYears));
  const [bio, setBio] = useState(p.bio ?? '');
  const valid = fullName.trim().length >= 2 && isValidPhone(phone) && (!alt || isValidPhone(alt));

  const save = () =>
    update.mutate(
      { id: p.id, fullName: fullName.trim(), phone, alternatePhone: alt || null, experienceYears: Number(years) || 0, bio: bio.trim() || null },
      {
        onSuccess: () => {
          toast.success('Details saved');
          goBack();
        },
      },
    );

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
        <TextField label="Full name" value={fullName} onChangeText={setFullName} autoCapitalize="words" />
        <TextField label="Mobile number" prefix="+91" value={phone} onChangeText={(v) => setPhone(cleanPhone(v))} keyboardType="phone-pad" />
        <TextField label="Alternate number (optional)" prefix="+91" value={alt} onChangeText={(v) => setAlt(cleanPhone(v))} keyboardType="phone-pad" />
        <TextField label="Years of experience" value={years} onChangeText={(v) => setYears(v.replace(/\D/g, '').slice(0, 2))} keyboardType="number-pad" />
        <TextField label="About you" placeholder="What you do best" value={bio} onChangeText={setBio} multiline maxLength={300} />
      </ScrollView>
      <BottomBar>
        <View style={styles.screen}>
          <Button label="Save" onPress={save} disabled={!valid} loading={update.isPending} />
        </View>
      </BottomBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 14 },
});
