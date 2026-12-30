import type { LocalizedText } from '@tamasha/core';
import type { RoleId } from '../engine';

/**
 * Role help (spec "Beginners": each card explains how to play it). `power` is the
 * one-line power text on the placeholder card face (PM order #chat-1); `play`
 * is the longer tip on the role help screen. Kept as data, apart from the
 * screens, so a pack or a new spec version can replace it. Typed by RoleId, so
 * a new role cannot ship without its help.
 */
export interface RoleHelp {
  readonly power: LocalizedText;
  readonly play: LocalizedText;
}

const h = (powerEn: string, powerBn: string, playEn: string, playBn: string): RoleHelp => ({
  power: { en: powerEn, bn: powerBn },
  play: { en: playEn, bn: playBn },
});

export const ROLE_HELP: Readonly<Record<RoleId, RoleHelp>> = {
  // ---- Town (spec, "Town" table) ----
  'vanilla-townie': h('No power, only a vote.', 'কোনো পাওয়ার নাই, শুধু ভোট।', 'Your vote is your weapon. Watch who talks too smoothly and who goes quiet.', 'তোমার ভোটই তোমার অস্ত্র। কে বেশি মিষ্টি কথা বলে আর কে হঠাৎ চুপ, খেয়াল রাখো।'),
  doctor: h('Saves one player each night.', 'প্রতি রাতে একজনকে বাঁচাও।', 'Save yourself only once, and never the same player two nights running. A good save looks like "nobody died" in the paper.', 'নিজেকে মাত্র একবার বাঁচাতে পারবা, আর একই জনকে পরপর দুই রাত না। ভালো সেভ মানে পেপারে লেখা "কেউ মরে নাই"।'),
  vigilante: h('Shoots someone at night.', 'রাতে কাউকে গুলি করো।', 'Two shots. Shoot a non-Mafia player and you lose the rest, so be sure before you pull the trigger.', 'দুইটা গুলি। মাফিয়া না এমন কাউকে মারলে বাকি গুলি শেষ, তাই নিশ্চিত হয়ে টিপো।'),
  detective: h('Learns if a player is Town or Anti-Town.', 'জানো কেউ পাড়ার নাকি পাড়ার না।', 'Each night check one player. The host signals thumbs up for Town, thumbs down for Anti-Town. The Godfather reads Town, and a framed player reads wrong.', 'প্রতি রাতে একজনকে চেক করো। হোস্ট বুড়ো আঙুল উপরে দিলে পাড়া, নিচে দিলে না। বড় ভাই পাড়া দেখায়, আর এডিট করা কেউ উল্টা দেখায়।'),
  lookout: h('Learns who visited a player.', 'জানো কার বাসায় কে গেছিল।', 'Watch one house a night. Whoever drops by gets seen, friend or killer.', 'রাতে এক বাসা পাহারা দাও। বন্ধু হোক বা খুনি, যে আসবে তাকে দেখবা।'),
  tracker: h('Learns whom a player visited.', 'জানো কেউ কার কাছে গেছিল।', 'Follow one player a night and see where they went. Quiet players with busy nights are suspicious.', 'রাতে একজনের পিছে লাগো, দেখো সে কোথায় গেছে। চুপচাপ মানুষের ব্যস্ত রাত, সন্দেহজনক।'),
  jailor: h('Jails a player: blocks and protects them, may execute.', 'একজনকে জেলে রাখো: আটকাও, বাঁচাও, চাইলে ফাঁসি।', 'Your prisoner cannot act and cannot be killed that night. You have one execution; save it for when you are sure.', 'জেলে যে থাকবে সে কিছু করতে পারবে না, তাকে কেউ মারতেও পারবে না। ফাঁসি একবারই, নিশ্চিত হলে দিও।'),
  transporter: h('Swaps two players for the night.', 'রাতের জন্য দুইজনকে অদলবদল করো।', 'Anything aimed at one lands on the other. Swap a likely target with a Mafia suspect and enjoy the chaos.', 'একজনের দিকে যা যাবে তা অন্যজনের উপর পড়বে। টার্গেট আর সন্দেহভাজনকে বদলাও, মজা দেখো।'),
  bodyguard: h('Takes the attack meant for a player.', 'কারো দিকে আসা হামলা নিজে নাও।', 'Stand in front of someone who matters. If they are attacked, you take the hit instead.', 'গুরুত্বপূর্ণ কারো সামনে দাঁড়াও। হামলা হলে গুলি খাবা তুমি।'),
  bulletproof: h('Survives one night attack.', 'এক রাতের হামলায় মরবা না।', 'Your extra life is a secret. Getting attacked and living tells you the Mafia fear you.', 'তোমার বাড়তি জান গোপন। হামলা খেয়ে বাঁচলে বুঝবা মাফিয়া তোমাকে ভয় পায়।'),
  escort: h("Blocks a player's action.", 'কারো রাতের কাজ আটকাও।', 'Keep one player busy all night. If they are Mafia, their plan fails; a blocked limited power is not spent.', 'সারা রাত একজনকে আড্ডায় বসাও। মাফিয়া হলে তার প্ল্যান ফেল; আটকে গেলে সীমিত পাওয়ার খরচ হয় না।'),
  veteran: h('Goes on alert and kills every visitor.', 'পাহারায় বসো, যে আসবে সে শেষ।', 'Three alerts. Anyone who visits you that night dies, even someone who came to help.', 'তিনবার পাহারা। ওই রাতে যে আসবে সে মরবে, সাহায্য করতে আসলেও।'),
  mason: h('Two partners who know each other.', 'দুই জিগরি দোস্ত, একে অপরকে চেনে।', 'You know your partner is Town. Vouch carefully: the Mafia love fake best friends.', 'তুমি জানো তোমার দোস্ত পাড়ার। সাবধানে সাক্ষী দাও, মাফিয়া নকল দোস্ত পছন্দ করে।'),
  announcer: h('Sends a public note each night.', 'প্রতি রাতে একটা নোট সবাইকে শোনাও।', 'Your note is read out in the morning, but you may not claim your role in it. Make it count.', 'তোমার নোট সকালে সবাইকে পড়ে শোনানো হবে, কিন্তু নিজের কার্ড বলা যাবে না। কাজের কথা লিখো।'),
  mayor: h('Can reveal; then your vote counts as two.', 'সামনে আসলে তোমার ভোট দুইটা।', 'Reveal at the right moment. Once you are out in the open, your vote counts double and the Mafia know your face.', 'ঠিক সময়ে সামনে আসো। সামনে আসলে ভোট দুইটা গুনবে, কিন্তু মাফিয়াও তোমাকে চিনবে।'),
  'jack-of-all-trades': h('Heal, kill, block and investigate, each once.', 'বাঁচাও, মারো, আটকাও, চেক করো, প্রতিটা একবার।', 'One power a night, each only once. Pick the right tool for the right night.', 'রাতে একটা পাওয়ার, প্রতিটা একবারই। ঠিক রাতে ঠিক জিনিস।'),
  retributionist: h('Revives a dead Town player once.', 'একজন মরা পাড়ার লোককে একবার ফিরাও।', 'From night 3 you can bring one dead Town player back. Choose someone whose power still helps.', 'তিন নম্বর রাত থেকে একজন মরা পাড়ার লোককে ফিরাতে পারবা। এমন কাউকে বাছো যার পাওয়ার কাজে লাগবে।'),
  medium: h('Chats with dead Town players at night.', 'রাতে মরা পাড়ার লোকদের সাথে কথা।', 'The dead know things. Ask the right questions and bring the answers back to the living.', 'মরারা অনেক জানে। ঠিক প্রশ্ন করো, উত্তর জীবিতদের কাছে আনো।'),
  'witch-potions': h('One save and one poison.', 'একটা বাঁচানোর, একটা বিষের ওষুধ।', 'Each potion once, one a night. Saving is easy to get right; poison is easy to regret.', 'প্রতিটা ওষুধ একবার, রাতে একটা। বাঁচানো সহজ, বিষ দিলে পরে আফসোস হতে পারে।'),
  'little-girl': h("May peek at the Mafia's picks.", 'মাফিয়ার পছন্দ উঁকি দিয়ে দেখো।', 'Peeking is risky: the longer you look, the more likely the Mafia notice. If they guess you, you die too.', 'উঁকি দেওয়া রিস্কি: যত বেশি দেখবা, তত ধরা পড়ার চান্স। ধরলে তুমিও মরবা।'),
  prince: h('Survives being voted out, once.', 'ভোটে বের হলেও একবার বেঁচে যাও।', 'The first time the table votes you out, you stay. Everyone sees it, so do not waste your one life on a bluff.', 'প্রথমবার ভোটে বের হলেও তুমি থেকে যাবা। সবাই দেখবে, তাই ফালতু ব্লাফে জান নষ্ট কোরো না।'),
  'tough-guy': h('Dies a day after being attacked.', 'হামলার একদিন পরে মরো।', 'A night attack does not kill you at once: you die when the next day ends. Use the day well.', 'রাতের হামলায় সাথে সাথে মরবা না: পরের দিন শেষে মরবা। দিনটা কাজে লাগাও।'),
  proxy: h('Dies in place of a voted-out player, once.', 'ভোটে বের হওয়া কারো জায়গায় একবার মরো।', 'When someone is voted out, you may step in openly before their card is shown. Save a key Town player, not a Jester.', 'কেউ ভোটে বের হলে কার্ড দেখানোর আগে তুমি সামনে আসতে পারো। পাড়ার কাজের মানুষকে বাঁচাও, নাটকবাজকে না।'),
  cupid: h('Learns who the two lovers are.', 'জানো দুই প্রেমিক কে কে।', 'On the first night the app picks two Town lovers. If one dies, both die, so keep them alive together.', 'প্রথম রাতে অ্যাপ দুইজন পাড়ার প্রেমিক বেছে নেয়। একজন মরলে দুইজনই, তাই দুইজনকেই বাঁচাও।'),
  'old-hag': h("Sends a player out of the next day's talk and vote.", 'কাউকে পরের দিনের আলোচনা আর ভোট থেকে বের করো।', 'Send a loud suspect to their room for a day. Not the same player twice in a row.', 'বেশি কথা বলা সন্দেহভাজনকে একদিন ঘরে পাঠাও। একই জনকে পরপর দুইবার না।'),
  'town-silencer': h('Target cannot speak or vote the next day.', 'পরের দিন কেউ কথা বা ভোট দিতে পারবে না।', 'Shut a smooth talker up for a day. Not the same player twice in a row.', 'মিষ্টি কথার কাউকে একদিন চুপ করাও। একই জনকে পরপর দুইবার না।'),

  // ---- Mafia (spec, "Mafia" table) ----
  godfather: h('Reads Town when checked; carries out the kill.', 'চেক করলে পাড়া দেখায়; খুনটা তুমিই করো।', 'You look innocent to the Detective and, with 10 or more players, survive one night attack. Lead the kill and keep your hands clean.', 'গোয়েন্দার চোখে তুমি নিরীহ, আর ১০ জন বা বেশি হলে এক রাতের হামলায় মরবা না। খুনের প্ল্যান তোমার, হাত পরিষ্কার রাখো।'),
  goon: h('No power beyond the team kill.', 'দলের খুন ছাড়া কোনো পাওয়ার নাই।', 'Vote with your team at night, blend in by day. Accuse confidently, defend lazily.', 'রাতে দলের সাথে ভোট, দিনে মিশে থাকো। জোরে অভিযোগ, হালকা ডিফেন্স।'),
  chatterbox: h("Blocks a player's action.", 'কারো রাতের কাজ আটকাও।', 'Talk a Doctor or Detective to death so their power fails tonight.', 'ডাক্তার বা গোয়েন্দাকে গল্পে আটকাও, আজকে তার পাওয়ার ফেল।'),
  framer: h('Makes Town look guilty, or Mafia innocent.', 'পাড়ার লোককে দোষী, মাফিয়াকে নিরীহ দেখাও।', 'Edit one player a night. A framed player reads the opposite way to the Detective.', 'রাতে একজনের ছবি এডিট করো। এডিট করা কেউ গোয়েন্দার কাছে উল্টা দেখায়।'),
  consigliere: h("Learns a player's exact role.", 'কারো আসল কার্ড জানো।', 'Dig up one secret a night, then point your team at the biggest threat.', 'রাতে একটা খবর বের করো, তারপর দলকে সবচেয়ে বড় বিপদের দিকে পাঠাও।'),
  'mafia-driver': h('Swaps two players for the night.', 'রাতের জন্য দুইজনকে অদলবদল করো।', 'Move the Doctor\'s save onto the wrong house, or send a shot somewhere harmless.', 'ডাক্তারের সেভ ভুল বাসায় পাঠাও, বা গুলি অন্য কোথাও ঘুরাও।'),
  silencer: h('Target cannot speak or vote next day.', 'পরের দিন কেউ কথা বা ভোট দিতে পারবে না।', 'Tape the mouth of whoever is closest to the truth.', 'যে সত্যের সবচেয়ে কাছে, তার মুখে স্কচটেপ।'),
  hammerer: h('Your vote secretly counts as two.', 'তোমার ভোট গোপনে দুইটা গুনে।', 'Nobody sees it, but your hand weighs double. Use it to swing close votes.', 'কেউ দেখবে না, কিন্তু তোমার হাত দুইটার সমান। টানটান ভোটে কাজে লাগাও।'),
  strongman: h('One kill that ignores protection and blocks.', 'একটা খুন যা কোনো বাঁচানো বা আটকানো মানে না।', 'Save it for the player the Doctor will surely protect.', 'যাকে ডাক্তার নিশ্চিত বাঁচাবে, তার জন্য রেখে দাও।'),
  'jack-of-all-scums': h('Single-use mix of Mafia powers.', 'মাফিয়ার নানা পাওয়ার, প্রতিটা একবার।', 'One power a night, each once. Read the table and choose the trick it needs.', 'রাতে একটা, প্রতিটা একবার। টেবিল বুঝে ঠিক চাল দাও।'),
  janitor: h("Hides a dead player's card, once.", 'একজন মরার কার্ড একবার লুকাও।', 'Clean a body and nobody learns what they were until the recap.', 'লাশ পরিষ্কার করো, শেষ পর্যন্ত কেউ জানবে না সে কী ছিল।'),
  forger: h('Rewrites a will before it is shown, once.', 'উইল দেখানোর আগে একবার বদলাও।', 'Make a dead player\'s last words point at the wrong person.', 'মরার শেষ কথা ভুল মানুষের দিকে ঘুরিয়ে দাও।'),
  minion: h('Knows the Mafia; they do not know you.', 'তুমি মাফিয়া চেনো, তারা তোমাকে চেনে না।', 'You read Town and do not count as Mafia for winning, but you win with them. Protect them from the shadows.', 'তুমি পাড়া দেখাও আর জেতার হিসাবে মাফিয়া না, কিন্তু জিতবা ওদের সাথে। আড়াল থেকে ওদের বাঁচাও।'),

  // ---- Third Party (spec, "Third Party" table) ----
  'guardian-angel': h('Keep your assigned player alive.', 'তোমার দায়িত্বের মানুষকে বাঁচিয়ে রাখো।', 'Two protections. You win if your player is alive at the end, whoever else wins.', 'দুইবার বাঁচাতে পারবা। শেষে সে বেঁচে থাকলে তুমি জিতবা, অন্য যেই জিতুক।'),
  executioner: h('Get your assigned Town player voted out.', 'তোমার টার্গেটকে ভোটে বের করাও।', 'Convince the table your target is guilty. If they die another way, you become a Jester.', 'টেবিলকে বোঝাও তোমার টার্গেটই দোষী। অন্যভাবে মরলে তুমি নাটকবাজ হয়ে যাবা।'),
  survivor: h('Stay alive to the end.', 'শেষ পর্যন্ত বেঁচে থাকো।', 'No night power. Make friends, avoid trouble, and win alongside whoever wins.', 'রাতে কোনো পাওয়ার নাই। বন্ধু বানাও, ঝামেলা এড়াও, যে জিতবে তার সাথে জিতো।'),
  'serial-killer': h('Kills every night; be the last one.', 'প্রতি রাতে খুন; শেষ পর্যন্ত টিকো।', 'You are on nobody\'s side. Win as the last alive or one of the final two.', 'তুমি কারো দলে না। শেষে একা বা শেষ দুইজনের একজন হলে জিতবা।'),
  witch: h("Redirects another player's action.", 'অন্য কারো কাজ অন্যদিকে ঘুরাও।', 'Pick a player and a new target for them. Their power lands where you say.', 'একজন আর তার নতুন টার্গেট বাছো। তার পাওয়ার পড়বে তোমার কথামতো জায়গায়।'),
  amnesiac: h("Takes a dead player's role and side.", 'মরা কারো কার্ড আর দল নিয়ে নাও।', 'Once, pick a dead player and become them, announced to all. Not the Godfather, Mayor or Jailor.', 'একবার, একজন মরার কার্ড নিয়ে নাও, সবাই জানবে। বড় ভাই, চেয়ারম্যান বা জেলার না।'),
  jester: h('Get voted out.', 'ভোটে বের হও।', 'Act suspicious enough to be voted out. Dying at night does not count. The game continues after you win.', 'এমন সন্দেহজনক হও যেন ভোটে বের করে। রাতে মরলে হবে না। তুমি জিতলেও গেম চলবে।'),
  arsonist: h('Douses players, then ignites them all.', 'কাউকে তেলে ভিজাও, পরে সবাইকে একসাথে জ্বালাও।', 'Each night douse one player or ignite everyone doused. Fire ignores protection.', 'প্রতি রাতে একজনকে ভিজাও বা ভিজানো সবাইকে জ্বালাও। আগুন কোনো বাঁচানো মানে না।'),
  'cult-leader': h('Recruits a player each night.', 'প্রতি রাতে একজনকে দলে টানো।', 'Recruits keep their powers. You win when every living player is in the cult.', 'দলে আসা লোক নিজের পাওয়ার রাখে। বেঁচে থাকা সবাই দলে আসলে তুমি জিতবা।'),
  'lone-wolf': h('Wakes with the Mafia but must stand alone.', 'মাফিয়ার সাথে জাগো, কিন্তু জিততে হবে একা।', 'Help the Mafia until it suits you not to. Win as the last alive or one of the final two.', 'যতক্ষণ লাভ ততক্ষণ মাফিয়াকে সাহায্য করো। শেষে একা বা শেষ দুইজনের একজন হলে জিতবা।'),
};
