import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { toast } from 'sonner-native';
import { ImagePlus, Plus } from 'lucide-react-native';

import { afterSheetClose, BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { Chips } from '@/components/shared/ui/chips';
import { CardListSkeleton } from '@/components/shared/screen-skeletons';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { pickImage } from '@/lib/shared/image';
import { DOCUMENT_LABEL, useAddDocument, useDeleteDocument, useDocuments, useKycStatus, type DocumentType, type KycStatus } from '@/lib/partner';

/**
 * What a document number looks like, per type. `clean` keeps only what can be in it (spaces and dashes go),
 * `ok` is the full format, and the error shows once as many characters as the shortest valid number are typed.
 */
const NUMBER_RULES: Record<DocumentType, { placeholder: string; digits?: boolean; max: number; min: number; ok: RegExp; error: string }> = {
  aadhaar: { placeholder: '1234 5678 9012', digits: true, max: 12, min: 12, ok: /^\d{12}$/, error: 'Aadhaar is 12 digits' },
  pan: { placeholder: 'ABCDE1234F', max: 10, min: 10, ok: /^[A-Z]{5}\d{4}[A-Z]$/, error: 'PAN looks like ABCDE1234F' },
  passport: { placeholder: 'A1234567', max: 8, min: 8, ok: /^[A-Z]\d{7}$/, error: 'Passport looks like A1234567' },
  driving_license: { placeholder: 'UP1420110012345', max: 16, min: 12, ok: /^[A-Z]{2}\d{2}[A-Z0-9]{8,12}$/, error: 'Licence looks like UP1420110012345' },
};
const cleanNumber = (type: DocumentType, v: string) => {
  const r = NUMBER_RULES[type];
  return v.toUpperCase().replace(r.digits ? /\D/g : /[^A-Z0-9]/g, '').slice(0, r.max);
};

const TYPES = (Object.keys(DOCUMENT_LABEL) as DocumentType[]).map((key) => ({ key, label: DOCUMENT_LABEL[key] }));

const HEADLINE: Record<KycStatus, { title: string; note: string }> = {
  not_submitted: { title: 'Verify your identity', note: 'Add one government ID to start getting jobs.' },
  pending: { title: 'Under review', note: 'We usually finish within 1–2 days.' },
  verified: { title: 'Verified', note: 'Your identity is confirmed.' },
  rejected: { title: 'Needs attention', note: 'We could not verify your ID. See the reason below.' },
};
/** Of the three bars (submitted, reviewed, verified), how many are filled. */
const FILLED: Record<KycStatus, number> = { not_submitted: 0, pending: 1, verified: 3, rejected: 1 };

/** ID documents for KYC, laid out like a settings page: the status on top, then one grouped list. */
export default function KycScreen() {
  const theme = useTheme();
  const docList = useDocuments();
  const docs = docList.data ?? [];
  const status = useKycStatus().data?.status ?? 'not_submitted';
  const remove = useDeleteDocument();
  const [adding, setAdding] = useState(false);
  const tone = status === 'verified' ? theme.good : status === 'rejected' ? theme.danger : theme.primary;
  const { title, note } = HEADLINE[status];

  return (
    <View style={[styles.screen, { backgroundColor: theme.canvas }]}>
      <ScreenHeader title="KYC documents" />
      {docList.isPending ? (
        <CardListSkeleton count={3} />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.status}>
            <Text role="heading" style={[styles.statusTitle, { color: theme.fg }]}>
              {title}
            </Text>
            <Text style={[styles.statusNote, { color: theme.muted }]}>{note}</Text>
            <View style={styles.bars}>
              {[0, 1, 2].map((i) => (
                <View key={i} style={[styles.bar, { backgroundColor: i < FILLED[status] ? tone : theme.line }]} />
              ))}
            </View>
          </View>

          <Text style={[styles.section, { color: theme.muted }]}>Documents</Text>
          <View style={[styles.group, { backgroundColor: theme.surface }]}>
            {docs.map((d) => {
              const label = d.verified ? 'Verified' : d.rejectionReason ? 'Rejected' : 'In review';
              const color = d.verified ? theme.good : d.rejectionReason ? theme.danger : theme.warn;
              return (
                <View key={d.id} style={[styles.row, { borderColor: theme.line }]}>
                  <View style={styles.flex}>
                    <Text style={[styles.rowTitle, { color: theme.fg }]}>{DOCUMENT_LABEL[d.documentType]}</Text>
                    <Text style={[styles.rowNote, { color: theme.muted }]}>{`•••• ${d.documentNumber.slice(-4)}`}</Text>
                    {d.rejectionReason ? <Text style={[styles.reason, { color: theme.danger }]}>{d.rejectionReason}. Remove it and add it again.</Text> : null}
                  </View>
                  <View style={styles.trail}>
                    <View style={styles.state}>
                      <View style={[styles.stateDot, { backgroundColor: color }]} />
                      <Text style={[styles.stateText, { color: theme.muted }]}>{label}</Text>
                    </View>
                    {d.verified ? null : (
                      <Text role="button" onPress={() => remove.mutate({ id: d.id })} disabled={remove.isPending} style={[styles.remove, { color: theme.danger }]}>
                        Remove
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
            {/* A verified partner is done: no more documents to add. */}
            {status === 'verified' ? null : (
            <Tap label="Add document" onPress={() => setAdding(true)} to={0.99}>
              <View style={[styles.row, styles.add, docs.length > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.line }]}>
                <Plus size={19} color={theme.icon} strokeWidth={2.4} />
                <Text style={[styles.addText, { color: theme.icon }]}>Add document</Text>
              </View>
            </Tap>
            )}
          </View>
          <Text style={[styles.footer, { color: theme.muted }]}>Aadhaar, PAN, passport or driving licence. Only the last 4 digits are shown here.</Text>
        </ScrollView>
      )}
      <AddDocumentSheet open={adding} onClose={() => setAdding(false)} />
    </View>
  );
}

function AddDocumentSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const theme = useTheme();
  const add = useAddDocument();
  const [type, setType] = useState<DocumentType>('aadhaar');
  const [number, setNumber] = useState('');
  const [front, setFront] = useState<string | null>(null);
  const [back, setBack] = useState<string | null>(null);

  const rule = NUMBER_RULES[type];
  const numberOk = rule.ok.test(number);
  const submit = () =>
    add.mutate(
      { documentType: type, documentNumber: number, frontImage: front ?? '', backImage: back },
      {
        onSuccess: () => {
          setNumber('');
          setFront(null);
          setBack(null);
          onClose();
          afterSheetClose(() => toast.success('Document sent for review'));
        },
      },
    );

  const photo = (label: string, value: string | null, set: (v: string | null) => void) => (
    <Tap label={value ? `Change ${label}` : `Add ${label}`} onPress={async () => set((await pickImage()) ?? value)} style={styles.flex}>
      <View style={[styles.photo, { backgroundColor: theme.field, borderColor: theme.line }]}>
        {value ? <Image source={{ uri: value }} alt={label} style={styles.fill} /> : <ImagePlus size={22} color={theme.muted} strokeWidth={2} />}
        <Text style={[styles.photoLabel, { color: theme.fg }]}>{label}</Text>
      </View>
    </Tap>
  );

  return (
    <BottomSheet open={open} onClose={onClose} title="Add a document">
      {/* A number from one kind of ID is never valid for another, so changing the kind clears it. */}
      <Chips
        options={TYPES}
        value={type}
        onChange={(t) => {
          setType(t);
          setNumber('');
        }}
      />
      <TextField
        label="Document number"
        placeholder={rule.placeholder}
        value={number}
        onChangeText={(v) => setNumber(cleanNumber(type, v))}
        keyboardType={rule.digits ? 'number-pad' : 'default'}
        autoCapitalize="characters"
        autoCorrect={false}
        maxLength={rule.max}
        error={number.length >= rule.min && !numberOk ? rule.error : undefined}
      />
      <View style={styles.photos}>
        {photo('Front', front, setFront)}
        {photo('Back (optional)', back, setBack)}
      </View>
      <Button label="Send for review" onPress={submit} disabled={!numberOk || !front} loading={add.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { paddingBottom: 40 },
  status: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 },
  statusTitle: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.8 },
  statusNote: { fontSize: 15, lineHeight: 21, marginTop: 4 },
  bars: { flexDirection: 'row', gap: 5, marginTop: 18 },
  bar: { flex: 1, height: 4, borderRadius: 2 },
  section: { fontSize: 13, fontWeight: '600', marginHorizontal: 20, marginBottom: 8 },
  group: { marginHorizontal: 16, borderRadius: 14, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontSize: 16, fontWeight: '500' },
  rowNote: { fontSize: 13.5, marginTop: 2, letterSpacing: 0.5, fontVariant: ['tabular-nums'] },
  reason: { fontSize: 12.5, lineHeight: 17, marginTop: 6 },
  trail: { alignItems: 'flex-end', gap: 6 },
  state: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  stateDot: { width: 7, height: 7, borderRadius: 3.5 },
  stateText: { fontSize: 14 },
  remove: { fontSize: 13, fontWeight: '500' },
  add: { gap: 8, borderBottomWidth: 0 },
  addText: { fontSize: 16, fontWeight: '500' },
  footer: { fontSize: 12.5, lineHeight: 18, marginHorizontal: 20, marginTop: 8 },
  photos: { flexDirection: 'row', gap: 10 },
  photo: { height: 110, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.85 },
  photoLabel: { fontSize: 12.5, fontWeight: '700' },
});
