export const STORAGE_BUCKET = "befulfilled-master-class";

export type PillarKey = "G" | "R" | "O" | "W" | "T" | "H";

export type PillarInfo = {
  key: PillarKey;
  letter: string;
  name: string;
  tagline: string;
  weeks: [number, number];
};

export const GROWTH_PILLARS: PillarInfo[] = [
  {
    key: "G",
    letter: "G",
    name: "Grateful",
    tagline: "Anchor your days in daily reflection and honest awareness of your habits.",
    weeks: [1, 2],
  },
  {
    key: "R",
    letter: "R",
    name: "Real",
    tagline: "Move from casual interest into genuine commitment and mental clarity.",
    weeks: [3, 4],
  },
  {
    key: "O",
    letter: "O",
    name: "Open-Minded",
    tagline: "Release old emotional weight and rewrite the inner stories shaping your life.",
    weeks: [5, 6],
  },
  {
    key: "W",
    letter: "W",
    name: "Willingness",
    tagline: "Protect your energy from hidden drainers and take full personal accountability.",
    weeks: [7, 8],
  },
  {
    key: "T",
    letter: "T",
    name: "Teachable",
    tagline: "Reframe your history with goals and reconnect with the life you truly want.",
    weeks: [9, 10],
  },
  {
    key: "H",
    letter: "H",
    name: "Honesty",
    tagline: "Capture everything you have learned and step forward with grounded joy.",
    weeks: [11, 12],
  },
];

export type CourseResource = {
  id: "week1-assignment" | "journal-sample";
  title: string;
  subtitle: string;
  description: string;
  objectKey: string;
  downloadName: string;
  previewImage: string;
  apiPath: string;
};

export const COURSE_RESOURCES: CourseResource[] = [
  {
    id: "week1-assignment",
    title: "Week 1 Assignment Worksheet",
    subtitle: "Printable PDF",
    description: "Action prompts and reflection questions to build consistency during your first week.",
    objectKey: "private/week1-assignment.pdf",
    downloadName: "BeFulfilled-Week-1-Assignment.pdf",
    previewImage: "/images/week1-assignment.webp",
    apiPath: "/api/assets/resource?id=week1-assignment",
  },
  {
    id: "journal-sample",
    title: "BeFulfilled Journal Week 1 Sample",
    subtitle: "Printable PDF",
    description: "The complete first week of daily morning and evening journal spreads so you can start right away.",
    objectKey: "private/befulfilled-journal-week1-sample.pdf",
    downloadName: "BeFulfilled-Journal-Week-1-Sample.pdf",
    previewImage: "/images/journal-sample.webp",
    apiPath: "/api/assets/resource?id=journal-sample",
  },
];

export function findResource(id: string): CourseResource | null {
  return COURSE_RESOURCES.find((item) => item.id === id) ?? null;
}

export type WeekLesson = {
  week: number;
  id: string;
  pillar: PillarKey;
  pillarName: string;
  title: string;
  duration: string;
  durationSeconds: number;
  summary: string;
  reflection: string;
  prompt: string;
  quote?: { text: string; author: string };
  image: string;
  objectKey: string;
  resourceIds?: CourseResource["id"][];
};

export const COURSE_WEEKS: WeekLesson[] = [
  {
    week: 1,
    id: "week-01",
    pillar: "G",
    pillarName: "Grateful",
    title: "Getting Into Action",
    duration: "2:00",
    durationSeconds: 120,
    summary: "Build purposeful morning and evening reflection habits so you can spot blind spots and take consistent daily action.",
    reflection: "Set aside ten minutes in the morning to ground your focus and ten minutes in the evening to review your day. Purposeful personal time gives you a clearer perspective when you look back over your week.",
    prompt: "Where can you protect twenty minutes on your calendar each day for honest morning and evening reflection?",
    quote: {
      text: "You will never find time for anything. If you want time, you must make it.",
      author: "Charles Buxton",
    },
    image: "/images/week-01.webp",
    objectKey: "private/week-01.mp4",
    resourceIds: ["week1-assignment", "journal-sample"],
  },
  {
    week: 2,
    id: "week-02",
    pillar: "G",
    pillarName: "Grateful",
    title: "Habits and Patterns Decoded",
    duration: "2:17",
    durationSeconds: 137,
    summary: "Review your first week honestly to uncover the habits that serve you and the patterns you are ready to replace.",
    reflection: "Look back over the pages from your first week and notice what repeated. Seeing your actual patterns on paper makes it far easier to decide what stays and what goes.",
    prompt: "What is one habit from this past week that you refuse to carry forward, and what will you practice in its place?",
    image: "/images/week-02.webp",
    objectKey: "private/week-02.mp4",
  },
  {
    week: 3,
    id: "week-03",
    pillar: "R",
    pillarName: "Real",
    title: "Are You Committed or Interested?",
    duration: "3:52",
    durationSeconds: 232,
    summary: "Separate genuine commitment from casual interest so past setbacks stop standing in front of what you can do today.",
    reflection: "Too many people stay intrigued by endless possibilities without ever choosing one path and following through. Do not let what you missed yesterday block the action you can take today.",
    prompt: "Where in your life have you been merely interested when the moment is asking you to be fully committed?",
    image: "/images/week-03.webp",
    objectKey: "private/week-03.mp4",
  },
  {
    week: 4,
    id: "week-04",
    pillar: "R",
    pillarName: "Real",
    title: "Thoughts and Things",
    duration: "2:07",
    durationSeconds: 127,
    summary: "Clear the mental clutter churning in your mind through an intentional brain dump that restores calm and focus.",
    reflection: "Unfinished tasks, unspoken worries, and lingering ideas quietly drain your attention all day long. Putting every churning thought on paper frees your mind to focus on what matters most.",
    prompt: "Write down every open loop sitting in your head right now, then circle the single item that deserves your attention first.",
    image: "/images/week-04.webp",
    objectKey: "private/week-04.mp4",
  },
  {
    week: 5,
    id: "week-05",
    pillar: "O",
    pillarName: "Open-Minded",
    title: "Life's Dumpster",
    duration: "9:04",
    durationSeconds: 544,
    summary: "Confront the emotional weight you carry and learn how to release old baggage instead of letting it spill onto the people you love.",
    reflection: "This week invites deeper honesty about the resentment, fear, or stress you may be pushing into the relationships that matter most. Naming what weighs you down is the first step toward setting it down.",
    prompt: "What heavy baggage have you been carrying into your closest relationships, and what would it take to let it go?",
    image: "/images/week-05.webp",
    objectKey: "private/week-05.mp4",
  },
  {
    week: 6,
    id: "week-06",
    pillar: "O",
    pillarName: "Open-Minded",
    title: "The Stories We Tell Ourselves",
    duration: "4:35",
    durationSeconds: 275,
    summary: "Examine the inner voice and old narratives shaping your choices so you can rewrite the story you live by.",
    reflection: "Every day you listen to an internal narrator commenting on what you deserve and what you can handle. Questioning outdated stories opens the door to healthier decisions and deeper peace.",
    prompt: "Which recurring story about yourself have you treated as fact even though it no longer serves who you are becoming?",
    image: "/images/week-06.webp",
    objectKey: "private/week-06.mp4",
  },
  {
    week: 7,
    id: "week-07",
    pillar: "W",
    pillarName: "Willingness",
    title: "Drainers and Drivers",
    duration: "3:11",
    durationSeconds: 191,
    summary: "Identify the hidden leaks draining your daily energy and intentionally invest your time in the people and work that fuel you.",
    reflection: "When your energy drops little by little, you barely notice until the tank is nearly empty. Auditing what drains you versus what drives you helps you plug the leaks before burnout sets in.",
    prompt: "List two drainers you can reduce or boundary this week and two drivers you will deliberately put on your calendar.",
    image: "/images/week-07.webp",
    objectKey: "private/week-07.mp4",
  },
  {
    week: 8,
    id: "week-08",
    pillar: "W",
    pillarName: "Willingness",
    title: "Accountability",
    duration: "4:42",
    durationSeconds: 282,
    summary: "Step out of waiting to be rescued and take full ownership of your decisions, relationships, and results.",
    reflection: "Blame keeps you waiting on someone else to change before your life improves. Choosing personal accountability puts the steering wheel back in your hands.",
    quote: {
      text: "Take accountability. Blame is the water in which many dreams and relationships drown.",
      author: "Steve Maraboli",
    },
    prompt: "What is one area of your life where taking complete ownership today would immediately shift your momentum?",
    image: "/images/week-08.webp",
    objectKey: "private/week-08.mp4",
  },
  {
    week: 9,
    id: "week-09",
    pillar: "T",
    pillarName: "Teachable",
    title: "Your History With Goals",
    duration: "3:07",
    durationSeconds: 187,
    summary: "Look honestly at how you have chased, missed, or abandoned goals in the past so you can set meaningful ones going forward.",
    reflection: "Most of us carry a complicated relationship with goals, swinging between all-out hustle and quiet disappointment. Understanding your past pattern lets you build goals aligned with your values instead of ego.",
    prompt: "What has your past experience with goals taught you about the pace, support, and clarity you actually need to finish?",
    image: "/images/week-09.webp",
    objectKey: "private/week-09.mp4",
  },
  {
    week: 10,
    id: "week-10",
    pillar: "T",
    pillarName: "Teachable",
    title: "The Dream Life",
    duration: "2:01",
    durationSeconds: 121,
    summary: "Reconnect with the dreams you shelved along the way and design concrete steps to bring adventure and purpose back into your life.",
    reflection: "It is never too late to honor the dreams you carried before routine and obligation took over. Naming what lights you up turns a distant wish into a real plan.",
    prompt: "What dream have you quietly put on hold for years, and what small step can you take toward it within the next seven days?",
    image: "/images/week-10.webp",
    objectKey: "private/week-10.mp4",
  },
  {
    week: 11,
    id: "week-11",
    pillar: "H",
    pillarName: "Honesty",
    title: "The Good, the Bad, and the Ugly",
    duration: "1:30",
    durationSeconds: 90,
    summary: "Pause after ten weeks of growth and write an honest letter to yourself capturing everything you have learned and overcome.",
    reflection: "Slow down and put pen to paper without editing yourself. Bringing the good, the bad, and the ugly into the light builds deep self-respect and lasting clarity.",
    prompt: "Write a candid letter to yourself acknowledging what you survived, what you released, and what you are proud to carry forward.",
    image: "/images/week-11.webp",
    objectKey: "private/week-11.mp4",
  },
  {
    week: 12,
    id: "week-12",
    pillar: "H",
    pillarName: "Honesty",
    title: "Happy",
    duration: "4:40",
    durationSeconds: 280,
    summary: "Bring all six G.R.O.W.T.H. pillars together into a sustainable way of living with deeper self-awareness, intention, and joy.",
    reflection: "Fulfillment is not a finish line you cross once; it is a daily rhythm of gratitude, honesty, and intentional choices. Carry these practices forward so your days stay aligned with who you want to be.",
    prompt: "Looking back across all twelve weeks, which daily habit has made the biggest difference in how you show up for yourself and others?",
    image: "/images/week-12.webp",
    objectKey: "private/week-12.mp4",
  },
];

export const ALL_WEEK_NUMBERS = COURSE_WEEKS.map((w) => w.week);
export const ALL_LESSON_IDS = COURSE_WEEKS.map((w) => w.id);

export function findWeekLesson(lessonId: string): WeekLesson | null {
  return COURSE_WEEKS.find((w) => w.id === lessonId) ?? null;
}

export function copyrightNotice(year = new Date().getFullYear()): string {
  return `© ${year} TAEO, LLC. All rights reserved.`;
}

export const EDUCATIONAL_DISCLAIMER =
  "Educational content only. This master class is for personal growth and informational purposes and is not medical, psychological, financial, or legal advice. Individual results depend on your own effort and consistency.";

export const AI_DISCLOSURE =
  "Some course administration, written summaries, and website tools are supported with AI assistance under Tony Grebmeier's review.";

export const DEFAULT_TIMEZONE = "America/Denver";

export function isValidTimeZone(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const tz = value.trim();
  if (!tz || tz.length > 80) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz }).format(new Date());
    return true;
  } catch {
    return false;
  }
}

export function safeTimeZone(value: unknown): string {
  return isValidTimeZone(value) ? value.trim() : DEFAULT_TIMEZONE;
}

export function localDateParts(date: Date, timeZone: string): { year: number; month: number; day: number; hour: number } {
  const tz = safeTimeZone(timeZone);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  const rawHour = get("hour");
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: rawHour === 24 ? 0 : rawHour,
  };
}

export function localDaysSinceEnrollment(enrolledAtIso: string, timeZone: string, now = new Date()): number {
  const enrolled = new Date(enrolledAtIso);
  if (Number.isNaN(enrolled.getTime())) return 0;
  const start = localDateParts(enrolled, timeZone);
  const cur = localDateParts(now, timeZone);
  const startUtc = Date.UTC(start.year, start.month - 1, start.day);
  const curUtc = Date.UTC(cur.year, cur.month - 1, cur.day);
  return Math.max(0, Math.floor((curUtc - startUtc) / (24 * 60 * 60 * 1000)));
}
