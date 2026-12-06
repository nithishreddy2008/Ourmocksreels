// story.js — "The Door" (OurMocks reel 3). Single source of truth: picture, subtitles, foley and music cues read these numbers.
export const DUR = 50.0;
export const ANIM_FPS = 12;
export const q = t => Math.floor(t * ANIM_FPS + 1e-6) / ANIM_FPS;
export const BPM = 100, BEAT = 60 / BPM;

// Dialogue start times (text, speaker and voice come from voice/lines.json)
export const VO = {
  d1: 0.20, m1: 4.60, d2: 7.15, m2: 9.82, d3: 14.25, m3: 17.3,
  m4: 20.45, m5: 22.82, m6: 25.4, d4: 28.4, m7: 32.18, d5: 37.3, m8: 41.35,
};
export const WHO = { d: 'PAPA', m: 'MEERA' };

// Shots [start, end, name, world]
export const SHOTS = [
  [0.00, 4.40, 'pCU', 'home'],      // Papa close-up, rice ball frozen, shake on "JEE"
  [4.40, 7.04, 'mCU', 'home'],      // Meera chewing; cold pause; "Then IISER, Papa."
  [7.04, 9.7, 'pCU2', 'home'],     // whip pan in: "IISER? Without JEE?"
  [9.7, 13.55, 'two', 'home'],     // two-shot; "Different exam. I. A. T." + two knocks
  [13.55, 14.25, 'doorWide', 'home'],  // wall becomes a blue door
  [14.25, 17.2, 'pCU3', 'home'],   // "Since when do we have that?"
  [17.2, 19.5, 'mCU2', 'home'],   // "Since you never asked."
  [19.5, 20.1, 'rush', 'home'],   // rush zoom into the door
  [20.1, 28.1, 'labTwo', 'lab'],  // same two-shot, lab world: 7 IISERs / BS-MS / lab from first year
  [28.1, 31.95, 'pLab', 'lab'],    // very slow push on Papa: "...Where do you even practise for this?"
  [31.95, 37, 'mCam', 'lab'],    // Meera turns to camera: "Comment IAT..."
  [37, 44.4, 'homeTwo', 'home'], // back home; "And if IAT doesn't work out?" / dead air / three more doors
  [44.4, DUR, 'end', 'end'],
];
export const shotAt = t => SHOTS.find(s => t >= s[0] && t < s[1]) || SHOTS[SHOTS.length - 1];

// Key beats
export const T = {
  jee: 0.98,            // the word "JEE" in d1 (shake)
  chew: [4.4, 7.04],
  whip: 7.04,
  knock: [13.25, 13.47],
  crack: 13.57, open: 13.75,
  rush: [19.5, 20.1], wipeIn: 20.1,
  doors7: 21.5,        // "IISERs": seven doors pop in, one per 0.09 s
  scroll: 23.32,
  pipette: 26.5, drip: 26.92, squeak: 27.2,
  tagIAT: 33.05,
  wipeOut: 37,
  deadAir: [40.35, 41.35],
  doors3: [43.03, 43.4, 43.77],
  end: 44.4,
};

// Music cues [t0, t1, name]
export const CUES = [
  [4.55, 13.57, 'lullaby'],
  [19.5, 20.1, 'riser'],
  [20.1, 28.1, 'lab'],
  [28.1, 31.95, 'pad'],
  [31.95, 36.9, 'labLight'],
  [37, 40.35, 'lullabyQuiet'],
  [43.03, 44.4, 'doorsRise'],
  [44.4, DUR, 'sting'],
];

// Fact tags in the lab world (VT323, typed in): [t0, t1, text]
export const TAGS = [
  [21.35, 28.7, '7 IISERs'],
  [23.15, 28.7, '5-YEAR BS-MS'],
  [25.5, 28.7, 'LAB FROM YEAR 1'],
];
