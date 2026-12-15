import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { toast } from 'sonner-native';
import { ImagePlus, Trash2 } from 'lucide-react-native';

import { BottomSheet } from '@/components/shared/ui/bottom-sheet';
import { Button } from '@/components/shared/ui/button';
import { Chips } from '@/components/shared/ui/chips';
import { ScreenHeader } from '@/components/shared/ui/screen-header';
import { Tap } from '@/components/shared/ui/tap';
import { TextField } from '@/components/shared/ui/text-field';
import { useTheme } from '@/lib/shared/use-theme';
import { pickImage } from '@/lib/shared/image';
import { DOCUMENT_LABEL, KYC_LABEL, useAddDocument, useDeleteDocument, useDocuments, useKycStatus, type DocumentType } from '@/lib/partner';

const TYPES = (Object.keys(DOCUMENT_LABEL) as DocumentType[]).map((key) => ({ key, label: DOCUMENT_LABEL[key] }));

/** ID documents for KYC: list with review state, add (front + optional back photo), remove unverified ones. */
export default function KycScreen() {
  const theme = useTheme();
  const docs = useDocuments().data ?? [];
  const status = useKycStatus().data?.status;
  const remove = useDeleteDocument();
  const [adding, setAdding] = useState(false);
  const card = [styles.card, { backgroundColor: theme.surface, borderColor: theme.line }];

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title="KYC documents" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={card}>
          <Text style={[styles.label, { color: theme.muted }]}>KYC status</Text>
          <Text style={[styles.big, { color: status === 'verified' ? theme.good : status === 'rejected' ? theme.danger : theme.fg }]}>{status ? KYC_LABEL[status] : ' '}</Text>
          <Text style={[styles.note, { color: theme.muted }]}>Add one government ID. Our team checks it within 1–2 days.</Text>
        </View>

        {docs.map((d) => (
          <View key={d.id} style={card}>
            <View style={styles.row}>
              <View style={styles.flex}>
                <Text style={[styles.title, { color: theme.fg }]}>{DOCUMENT_LABEL[d.documentType]}</Text>
                <Text style={[styles.note, { color: theme.muted }]}>{d.documentNumber}</Text>
              </View>
              <Text style={[styles.tag, { color: d.verified ? theme.good : d.rejectionReason ? theme.danger : theme.warn }]}>
                {d.verified ? 'Verified' : d.rejectionReason ? 'Rejected' : 'In review'}
              </Text>
              {d.verified ? null : (
                <Tap label={`Remove ${DOCUMENT_LABEL[d.documentType]}`} onPress={() => remove.mutate({ id: d.id })} disabled={remove.isPending}>
                  <Trash2 size={18} color={theme.danger} strokeWidth={2.2} />
                </Tap>
              )}
            </View>
            {d.rejectionReason ? <Text style={[styles.note, { color: theme.danger }]}>Why: {d.rejectionReason}. Remove it and add it again.</Text> : null}
          </View>
        ))}

        <Button label="Add a document" variant={docs.length ? 'outline' : 'primary'} onPress={() => setAdding(true)} />
      </ScrollView>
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

  const submit = () =>
    add.mutate(
      { documentType: type, documentNumber: number.trim(), frontImage: front ?? '', backImage: back },
      {
        onSuccess: () => {
          toast.success('Document sent for review');
          setNumber('');
          setFront(null);
          setBack(null);
          onClose();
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
      <Chips options={TYPES} value={type} onChange={setType} />
      <TextField label="Document number" value={number} onChangeText={setNumber} autoCapitalize="characters" autoCorrect={false} />
      <View style={styles.photos}>
        {photo('Front', front, setFront)}
        {photo('Back (optional)', back, setBack)}
      </View>
      <Button label="Send for review" onPress={submit} disabled={!number.trim() || !front} loading={add.isPending} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 12 },
  card: { borderRadius: 18, borderWidth: 1, padding: 14, gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  label: { fontSize: 12.5, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  big: { fontSize: 20, fontWeight: '800' },
  title: { fontSize: 15.5, fontWeight: '700' },
  note: { fontSize: 13, lineHeight: 18 },
  tag: { fontSize: 12.5, fontWeight: '700' },
  photos: { flexDirection: 'row', gap: 10 },
  photo: { height: 110, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center', gap: 6, overflow: 'hidden' },
  fill: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.85 },
  photoLabel: { fontSize: 12.5, fontWeight: '700' },
});
