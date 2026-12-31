import type { LocalizedText } from '@tamasha/core';
import {
  AddCup,
  Chip,
  ChipRow,
  CoilTimer,
  colors,
  GameCard,
  HoldKey,
  IconKey,
  Key,
  MafiaArt,
  MurubbiArt,
  PaintedWarning,
  PlayerCup,
  PlayerCups,
  Poster,
  RickshawArt,
  ScoreBoard,
  Sheet,
  ShopSign,
  SpeechBubble,
  Stamp,
  SwitchPlate,
  space,
  ToLetPoster,
  type,
} from '@tamasha/ui';
import { router } from 'expo-router';
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LostScreen } from '../../empty/LostScreen';
import { useLocale } from '../../locale';

const c = colors('blackout');
const BN_DIGITS = '০১২৩৪৫৬৭৮৯';

/**
 * Component gallery for review: every @tamasha/ui component and state, in the
 * current language. Flip বাং | EN at the top. Not linked from home; open /dev/ui.
 * Development builds only, like /dev/room: a production build shows the not-found page.
 */
export default function GalleryRoute() {
  if (!__DEV__) return <LostScreen />;
  return <Gallery />;
}

function Gallery() {
  const { locale, setLocale } = useLocale();
  const L = (text: LocalizedText) => text[locale];
  const num = (n: number) => (locale === 'bn' ? String(n).replace(/\d/g, (d) => BN_DIGITS[+d]!) : String(n));
  const insets = useSafeAreaInsets();

  const [family, setFamily] = useState(true);
  const [sound, setSound] = useState(false);
  const [season, setSeason] = useState('poush');
  const [sheet, setSheet] = useState(false);
  const [secret, setSecret] = useState(false);
  const [seconds, setSeconds] = useState(42);
  const [running, setRunning] = useState(true);
  const [picked, setPicked] = useState<string | null>('rafi');
  const [scores, setScores] = useState({ nabila: 12, rafi: 7, tuli: 3 });
  const [stampKey, setStampKey] = useState(0);
  const [bubbleKey, setBubbleKey] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setSeconds((s) => (s <= 0 ? 0 : s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);

  const names = { nabila: L({ bn: 'নাবিলা', en: 'Nabila' }), rafi: L({ bn: 'রাফি', en: 'Rafi' }), tuli: L({ bn: 'তুলি', en: 'Tuli' }) };
  const top = Math.max(...Object.values(scores));

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + space[4], paddingBottom: insets.bottom + space[6] }]}>
        <View style={styles.topBar}>
          <IconKey icon="back" accessibilityLabel={L({ bn: 'ফিরে যাও', en: 'Back' })} onPress={() => router.back()} />
          <Text style={styles.h1}>{L({ bn: 'ডিজাইন সিস্টেম', en: 'Design system' })}</Text>
          <Chip
            label={locale === 'bn' ? 'বাং → EN' : 'EN → বাং'}
            accessibilityLabel={locale === 'bn' ? 'Switch to English' : 'বাংলায় দেখাও'}
            onPress={() => setLocale(locale === 'bn' ? 'en' : 'bn')}
          />
        </View>

        <Section title="Buttons">
          <Key label={L({ bn: 'পরের জন', en: 'Next player' })} onPress={() => {}} />
          <Key variant="start" label={L({ bn: 'গেম শুরু', en: 'Start game' })} onPress={() => {}} />
          <Row>
            <Key variant="ready" label={L({ bn: 'রেডি', en: 'Ready' })} onPress={() => {}} style={styles.flex} />
            <Key variant="quiet" label={L({ bn: 'পরে', en: 'Later' })} onPress={() => {}} style={styles.flex} />
          </Row>
          <Key label={L({ bn: 'বন্ধ আছে', en: 'Disabled' })} onPress={() => {}} disabled />
          <Key size="wide" label={L({ bn: 'পরের জন', en: 'Next player' })} onPress={() => {}} />
          <Row>
            <IconKey icon="packs" accessibilityLabel={L({ bn: 'গেম প্যাক', en: 'Game packs' })} onPress={() => {}} />
            <IconKey icon="settings" accessibilityLabel={L({ bn: 'সেটিংস', en: 'Settings' })} onPress={() => {}} />
            <IconKey icon="packs" tone="dark" accessibilityLabel={L({ bn: 'গেম প্যাক', en: 'Game packs' })} onPress={() => {}} />
            <IconKey icon="settings" tone="dark" accessibilityLabel={L({ bn: 'সেটিংস', en: 'Settings' })} onPress={() => {}} />
            <IconKey icon="close" accessibilityLabel={L({ bn: 'বন্ধ করো', en: 'Close' })} onPress={() => {}} />
            <IconKey icon="info" accessibilityLabel={L({ bn: 'নিয়ম', en: 'Rules' })} onPress={() => {}} />
          </Row>
          <View style={styles.secret}>
            <Text style={[styles.secretText, !secret && styles.secretHidden]}>
              {secret ? L({ bn: 'তুমি মাফিয়া', en: "You're the Mafia" }) : '• • • • •'}
            </Text>
          </View>
          <HoldKey
            label={L({ bn: 'ধরে রাখো, দেখো', en: 'Hold to see' })}
            heldLabel={L({ bn: 'ছাড়লেই লুকাবে', en: 'Let go to hide' })}
            onReveal={() => setSecret(true)}
            onHide={() => setSecret(false)}
          />
        </Section>

        <Section title="Controls">
          <Row>
            <SwitchPlate
              value={family}
              onValueChange={setFamily}
              labelOn={L({ bn: 'ফ্যামিলি অন', en: 'Family on' })}
              labelOff={L({ bn: 'ফ্যামিলি অফ', en: 'Family off' })}
            />
            <SwitchPlate
              value={sound}
              onValueChange={setSound}
              labelOn={L({ bn: 'সাউন্ড অন', en: 'Sound on' })}
              labelOff={L({ bn: 'সাউন্ড অফ', en: 'Sound off' })}
            />
            <SwitchPlate value disabled onValueChange={() => {}} labelOn={L({ bn: 'বন্ধ', en: 'Locked' })} labelOff="" />
          </Row>
          <ChipRow>
            {(
              [
                ['poush', { bn: 'পৌষ', en: 'Poush' }],
                ['borsha', { bn: 'বর্ষা', en: 'Monsoon' }],
                ['boishakh', { bn: 'বৈশাখ', en: 'Boishakh' }],
                ['eid', { bn: 'ঈদ', en: 'Eid' }],
              ] as const
            ).map(([id, label]) => (
              <Chip key={id} label={L(label)} selected={season === id} onPress={() => setSeason(id)} />
            ))}
            <Chip label={L({ bn: '৪-১০ জন', en: '4-10 players' })} />
          </ChipRow>
        </Section>

        <Section title="Sheet">
          <Key variant="ready" label={L({ bn: 'শিট খোলো', en: 'Open sheet' })} onPress={() => setSheet(true)} />
        </Section>

        <Section title="SpeechBubble">
          <SpeechBubble key={`a${bubbleKey}`} text={L({ bn: 'আড্ডা জমুক। কে কে আছো?', en: "Let's get the adda going. Who's here?" })} />
          <SpeechBubble key={`b${bubbleKey}`} delay={150} tail="bottom-left" text={L({ bn: 'যাহ! কারেন্ট গেল।', en: "Ugh! Current's gone." })} />
          <SpeechBubble key={`c${bubbleKey}`} delay={300} tail="top-left" text={L({ bn: 'জ্যাম বললে হবে না।', en: "Traffic won't cut it." })} />
          <SpeechBubble key={`d${bubbleKey}`} delay={450} tail="top-right" live text={L({ bn: 'দোকান এখনো খুলে নাই।', en: "Shop's not open yet." })} style={styles.end} />
          <Key variant="quiet" label={L({ bn: 'আবার দেখাও', en: 'Replay' })} onPress={() => setBubbleKey((k) => k + 1)} />
        </Section>

        <Section title="GameCard">
          <GameCard
            size="large"
            tone="paper"
            tilt={-0.8}
            badge={L({ bn: 'আজকের গেম', en: "Today's game" })}
            title={L({ bn: 'আসতেছি রাস্তায়', en: 'On My Way!' })}
            subtitle={L({ bn: 'Ashtesi Rastay', en: 'আসতেছি রাস্তায়' })}
            tagline={L({ bn: 'Excuse ready ache?', en: 'Got your excuse ready?' })}
            playLabel={L({ bn: 'খেলো', en: 'Play' })}
            art={<RickshawArt />}
            accessibilityLabel={L({ bn: 'আসতেছি রাস্তায় খেলো', en: 'Play On My Way' })}
            onPress={() => {}}
          />
          <Row>
            <GameCard
              tone="marigold"
              tilt={1}
              enterDelay={80}
              title={L({ bn: 'মুরুব্বি শুনে ফেলবে', en: 'Uncle Heard That' })}
              subtitle={L({ bn: 'Murubbi Shune Felbe', en: 'মুরুব্বি শুনে ফেলবে' })}
              art={<MurubbiArt />}
              onPress={() => {}}
            />
            <GameCard
              tone="sindoor"
              tilt={-1}
              enterDelay={160}
              title={L({ bn: 'মাফিয়া', en: 'Mafia' })}
              subtitle={L({ bn: 'Mafia', en: 'মাফিয়া' })}
              art={<MafiaArt />}
              onPress={() => {}}
            />
          </Row>
        </Section>

        <Section title="CoilTimer">
          <View style={styles.center}>
            <CoilTimer
              seconds={seconds}
              total={60}
              display={num(seconds)}
              paused={!running}
              accessibilityLabel={L({ bn: `${num(seconds)} সেকেন্ড বাকি`, en: `${seconds} seconds left` })}
            />
          </View>
          <Row>
            <Key variant="ready" label={running ? L({ bn: 'থামাও', en: 'Pause' }) : L({ bn: 'চালাও', en: 'Run' })} onPress={() => setRunning((r) => !r)} style={styles.flex} />
            <Key variant="quiet" label={L({ bn: 'শেষ ১২', en: 'Last 12' })} onPress={() => setSeconds(12)} style={styles.flex} />
            <Key variant="quiet" label={L({ bn: 'আবার', en: 'Reset' })} onPress={() => setSeconds(60)} style={styles.flex} />
          </Row>
        </Section>

        <Section title="PlayerCups">
          <PlayerCups>
            {(Object.keys(scores) as (keyof typeof scores)[]).map((id, i) => (
              <PlayerCup
                key={id}
                name={names[id]}
                fill={scores[id] / Math.max(15, top)}
                status={scores[id] === top ? L({ bn: 'এগিয়ে', en: 'ahead' }) : L({ bn: 'পিছে', en: 'behind' })}
                selected={picked === id}
                onPress={() => setPicked(id)}
                enterDelay={i * 70}
              />
            ))}
            <PlayerCup name={L({ bn: 'মিতু', en: 'Mitu' })} fill={1} status={L({ bn: 'ফুল', en: 'full' })} enterDelay={210} avatar="mango" />
            <AddCup label={L({ bn: 'যোগ করো', en: 'add' })} accessibilityLabel={L({ bn: 'প্লেয়ার যোগ করো', en: 'Add a player' })} onPress={() => {}} />
          </PlayerCups>
        </Section>

        <Section title="ScoreBoard">
          <ScoreBoard
            title={L({ bn: 'স্কোর', en: 'Score' })}
            rows={(Object.keys(scores) as (keyof typeof scores)[]).map((id) => ({ id, name: names[id], score: scores[id], display: num(scores[id]) }))}
            rowLabel={(r) => `${r.name}, ${r.display}`}
          />
          <Row>
            {(Object.keys(scores) as (keyof typeof scores)[]).map((id) => (
              <Key
                key={id}
                variant="quiet"
                label={`${names[id]} +${num(1)}`}
                onPress={() => setScores((s) => ({ ...s, [id]: s[id] + 1 }))}
                style={styles.flex}
              />
            ))}
          </Row>
        </Section>

        <Section title="ShopSign">
          <ShopSign
            code
            kicker={L({ bn: 'আড্ডায় ঢোকো', en: 'Join the adda' })}
            title="KAK47"
            owner={L({ bn: 'প্রোঃ কাক মিয়া', en: 'Prop. Crow Mia' })}
            accessibilityLabel={L({ bn: 'রুম কোড K A K 4 7', en: 'Room code K A K 4 7' })}
          />
          <ShopSign size="small" title={L({ bn: 'আসতেছি রাস্তায়', en: 'On My Way!' })} enterDelay={120} />
        </Section>

        <Section title="Verdicts">
          <Row style={styles.stamps}>
            <Stamp key={`s${stampKey}`} tone="suspect" text={L({ bn: 'সন্দেহ', en: 'Suspect' })} />
            <Stamp key={`c${stampKey}`} tone="cleared" delay={350} text={L({ bn: 'বেকসুর', en: 'Cleared' })} />
            <Stamp key={`k${stampKey}`} tone="caught" delay={700} text={L({ bn: 'ধরা!', en: 'Caught!' })} />
          </Row>
          <Stamp key={`l${stampKey}`} size="large" tone="suspect" delay={1050} text={L({ bn: 'মাফিয়া', en: 'Mafia' })} />
          <Key variant="quiet" label={L({ bn: 'আবার সিল মারো', en: 'Stamp again' })} onPress={() => setStampKey((k) => k + 1)} />
        </Section>

        <Section title="WallNotices">
          <PaintedWarning
            text={L({ bn: 'এখানে পোস্টার লাগাবেন না', en: 'NO POSTERS' })}
            signature={L({ bn: '- আদেশক্রমে', en: '- By order' })}
          />
          <Row style={styles.posters}>
            <Poster
              title={L({ bn: 'ভর্তি চলছে!', en: 'Admission open!' })}
              heading={L({ bn: 'SSC ব্যাচ', en: 'SSC batch' })}
              subheading={L({ bn: 'বল্টু স্যার', en: 'Boltu Sir' })}
              fine={L({ bn: '২০ বছরের অভিজ্ঞতা', en: '20 years of experience' })}
              punchline={L({ bn: 'A+ এর গ্যারান্টি নাই', en: 'A+ not guaranteed' })}
            />
            <ToLetPoster
              title={L({ bn: 'বাসা ভাড়া', en: 'To-let' })}
              note={L({ bn: 'ব্যাচেলর নিষেধ', en: 'No bachelors' })}
              stripLabel={L({ bn: 'ভাড়া', en: 'Rent' })}
              tearLabel={L({ bn: 'একটা নম্বর ছিঁড়ে নাও', en: 'Tear off a number' })}
              enterDelay={120}
            />
          </Row>
        </Section>
      </ScrollView>

      <Sheet
        visible={sheet}
        onClose={() => setSheet(false)}
        title={L({ bn: 'কীভাবে খেলবা?', en: 'How will you play?' })}
        closeLabel={L({ bn: 'বন্ধ করো', en: 'Close' })}
      >
        <Key label={L({ bn: 'এক ফোন ঘুরাও', en: 'Pass one phone' })} onPress={() => setSheet(false)} />
        <Key variant="ready" label={L({ bn: 'সবার ফোন + TV', en: "Everyone's phone + TV" })} onPress={() => setSheet(false)} />
      </Sheet>
    </View>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.h2}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Row({ children, style }: { children: ReactNode; style?: object }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.wall },
  content: { paddingHorizontal: space[4], gap: space[6] },
  topBar: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  h1: { ...type.title, color: c.paper, flex: 1 },
  section: { gap: space[4] },
  h2: { ...type.label, color: c.textMuted, letterSpacing: 1, textTransform: 'uppercase' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3], alignItems: 'flex-start' },
  flex: { flex: 1, minWidth: 96 },
  center: { alignItems: 'center' },
  end: { alignSelf: 'flex-end' },
  secret: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  secretText: { ...type.title, color: c.marigold },
  secretHidden: { color: c.textMuted, letterSpacing: 4 },
  stamps: { justifyContent: 'center', gap: space[5], paddingVertical: space[3] },
  posters: { justifyContent: 'space-around', gap: space[6] },
});
