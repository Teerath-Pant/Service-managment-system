import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { toast } from 'sonner-native';
import { BadgePercent, Check, Clock, Crown, RotateCcw, Truck, type LucideIcon } from 'lucide-react-native';

import { BottomBar } from '@/components/ui/bottom-bar';
import { Button } from '@/components/ui/button';
import { ScreenHeader } from '@/components/ui/screen-header';
import { Tap } from '@/components/ui/tap';
import { APP_NAME } from '@/constants/app';
import { promos } from '@/constants/colors';
import { useTheme } from '@/hooks/use-theme';
import { money } from '@/utils/format';

// ponytail: Plus is not in the backend yet; this page is marketing only.
const VISIT_FEE = 49;
const PLUS = promos.plus;
const OFF = 0.15;
const EXAMPLE = 1200;

const BENEFITS: { icon: LucideIcon; title: string; note: string }[] = [
  { icon: BadgePercent, title: '15% off every booking', note: 'On all services, on top of most offers' },
  { icon: Truck, title: 'No visit fee', note: `Save ${money(VISIT_FEE)} on every visit` },
  { icon: Clock, title: 'Priority slots', note: 'First pick of evening and weekend times' },
  { icon: RotateCcw, title: 'Free redo', note: 'Not happy? We send someone again at no cost' },
];

const PLANS = [
  { id: '3m', months: 3, price: 129 },
  { id: '6m', months: 6, price: 199, tag: 'Popular' },
  { id: '12m', months: 12, price: 349, tag: 'Best value' },
];

// ponytail: plans and prices are sample values; load them and take payment through the backend.
/** Membership page: benefits, savings and plan choice. */
export default function PlusScreen() {
  const theme = useTheme();
  const [planId, setPlanId] = useState('6m');
  const plan = PLANS.find((p) => p.id === planId) ?? PLANS[1];
  const saving = Math.round(EXAMPLE * OFF) + VISIT_FEE;

  return (
    <View style={[styles.screen, { backgroundColor: theme.bg }]}>
      <ScreenHeader title={`${APP_NAME} Plus`} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <LinearGradient colors={PLUS.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
            <View style={[styles.crown, { backgroundColor: PLUS.pill }]}>
              <Crown size={24} color={PLUS.pillInk} strokeWidth={2.2} />
            </View>
            <Text style={[styles.heroTitle, { color: PLUS.ink }]}>Save on every visit</Text>
            <Text style={[styles.heroNote, { color: PLUS.ink }]}>
              On a {money(EXAMPLE)} booking you save {money(saving)}. Most members earn the fee back in their first booking.
            </Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {BENEFITS.map(({ icon: Icon, title, note }, i) => (
            <View key={title}>
              {i > 0 ? <View style={[styles.divider, { backgroundColor: theme.line }]} /> : null}
              <View style={styles.benefit}>
                <View style={[styles.icon, { backgroundColor: theme.field }]}>
                  <Icon size={18} color={theme.fg} strokeWidth={2.1} />
                </View>
                <View style={styles.flex}>
                  <Text style={[styles.title, { color: theme.fg }]}>{title}</Text>
                  <Text style={[styles.note, { color: theme.muted }]}>{note}</Text>
                </View>
              </View>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).duration(400)}>
          <Text style={[styles.heading, { color: theme.fg }]}>Choose a plan</Text>
          <View role="radiogroup" aria-label="Plan" style={styles.plans}>
            {PLANS.map((p) => {
              const on = p.id === planId;
              return (
                <Tap key={p.id} label={`${p.months} months, ${money(p.price)}`} onPress={() => setPlanId(p.id)} style={styles.flex} to={0.96}>
                  <View aria-checked={on} style={[styles.plan, { backgroundColor: theme.surface, borderColor: on ? theme.primary : theme.line }]}>
                    {p.tag ? (
                      <View style={[styles.tag, { backgroundColor: on ? theme.primary : theme.field }]}>
                        <Text style={[styles.tagText, { color: on ? theme.onPrimary : theme.muted }]}>{p.tag}</Text>
                      </View>
                    ) : null}
                    <Text style={[styles.months, { color: theme.fg }]}>{p.months}</Text>
                    <Text style={[styles.unit, { color: theme.muted }]}>months</Text>
                    <Text style={[styles.price, { color: theme.fg }]}>{money(p.price)}</Text>
                    <Text style={[styles.per, { color: theme.muted }]}>{money(Math.round(p.price / p.months))}/mo</Text>
                    {on ? (
                      <View style={[styles.check, { backgroundColor: theme.primary }]}>
                        <Check size={12} color={theme.onPrimary} strokeWidth={3.2} />
                      </View>
                    ) : null}
                  </View>
                </Tap>
              );
            })}
          </View>
        </Animated.View>

        <Text style={[styles.fine, { color: theme.faint }]}>Renews only if you choose to. Cancel any time from your account.</Text>
      </ScrollView>

      <BottomBar>
        <View style={styles.flex}>
          <Button
            label={`Join for ${money(plan.price)}`}
            onPress={() => toast.info('Plus payments open soon', { description: `Weâ€™ll let you know when the ${plan.months}-month plan is ready.` })}
          />
        </View>
      </BottomBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  flex: { flex: 1 },
  content: { padding: 16, paddingTop: 4, gap: 16 },
  hero: { borderRadius: 22, padding: 18, overflow: 'hidden' },
  crown: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 24, fontWeight: '800', letterSpacing: -0.7, marginTop: 14 },
  heroNote: { fontSize: 14, lineHeight: 20, marginTop: 6, opacity: 0.88 },
  card: { borderRadius: 18, borderWidth: 1, paddingHorizontal: 12 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  icon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '700' },
  note: { fontSize: 12.5, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 48 },
  heading: { fontSize: 17, fontWeight: '800', letterSpacing: -0.3, marginBottom: 10 },
  plans: { flexDirection: 'row', gap: 10, paddingTop: 10 },
  plan: { borderRadius: 18, borderWidth: 1.5, paddingTop: 24, paddingBottom: 14, alignItems: 'center' },
  tag: { position: 'absolute', top: -10, paddingHorizontal: 8, height: 20, borderRadius: 10, justifyContent: 'center' },
  tagText: { fontSize: 10.5, fontWeight: '800' },
  months: { fontSize: 26, fontWeight: '800', letterSpacing: -0.8 },
  unit: { fontSize: 12, marginTop: -2 },
  price: { fontSize: 16, fontWeight: '800', marginTop: 10, fontVariant: ['tabular-nums'] },
  per: { fontSize: 11.5, marginTop: 2, fontVariant: ['tabular-nums'] },
  check: { position: 'absolute', top: 8, right: 8, width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  fine: { fontSize: 12, textAlign: 'center' },
});
