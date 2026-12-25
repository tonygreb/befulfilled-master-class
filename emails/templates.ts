import { COURSE_WEEKS } from "../shared/course.js";

export type EmailTemplateKey =
  | "confirm"
  | "welcome"
  | "signin"
  | "week-02"
  | "week-03"
  | "week-04"
  | "week-05"
  | "week-06"
  | "week-07"
  | "week-08"
  | "week-09"
  | "week-10"
  | "week-11"
  | "week-12";

export type EmailTemplateOverride = {
  template_key: string;
  subject: string;
  body_text: string;
  updated_at?: string;
};

export type EmailTemplateMeta = {
  key: EmailTemplateKey;
  label: string;
  description: string;
  defaultSubject: string;
  defaultBody: string;
  placeholders: string[];
};

const weeklyTemplates: EmailTemplateMeta[] = COURSE_WEEKS.filter((w) => w.week >= 2).map((w) => {
  const key = `week-${String(w.week).padStart(2, "0")}` as EmailTemplateKey;
  return {
    key,
    label: `Week ${w.week} Check-In (${w.pillarName}: ${w.title})`,
    description: `Sent at 7:00 AM in the student's local time zone ${w.week - 1} week(s) after confirmation.`,
    defaultSubject: `Week ${w.week} of BeFulfilled Master Class: ${w.title}`,
    defaultBody: [
      "Hi {{firstName}},",
      "",
      `You are stepping into Week ${w.week} of the BeFulfilled Master Class under our ${w.pillarName} pillar: ${w.title}.`,
      "",
      w.reflection,
      "",
      `This week's journal prompt: ${w.prompt}`,
      "",
      "{{courseUrl}}",
      "",
      "Tony",
    ].join("\n"),
    placeholders: ["{{firstName}}", "{{courseUrl}}"],
  };
});

export const EMAIL_TEMPLATE_META: EmailTemplateMeta[] = [
  {
    key: "confirm",
    label: "Confirmation Email",
    description: "Sent immediately when a student signs up so they can verify their inbox and unlock all 12 weeks.",
    defaultSubject: "Confirm your email to unlock the BeFulfilled Master Class",
    defaultBody: [
      "Hi {{firstName}},",
      "",
      "Thank you for signing up for the BeFulfilled Master Class with Tony Grebmeier.",
      "",
      "Click the button below to confirm your email address and unlock immediate, self-paced access to all 12 weekly video lessons across the six G.R.O.W.T.H. pillars plus your printable Week 1 BeFulfilled Journal Sample and worksheet.",
      "",
      "{{actionUrl}}",
      "",
      "If you did not request this course, you can safely ignore this message and nothing further will be sent.",
      "",
      "Tony",
    ].join("\n"),
    placeholders: ["{{firstName}}", "{{actionUrl}}"],
  },
  {
    key: "welcome",
    label: "Welcome Email (Week 1)",
    description: "Sent once right after the student confirms their email address.",
    defaultSubject: "Welcome to the BeFulfilled Master Class (all 12 weeks unlocked)",
    defaultBody: [
      "Hi {{firstName}},",
      "",
      "You are officially in, and all 12 weekly lessons of the BeFulfilled Master Class are unlocked for you right now.",
      "",
      "You can move through the six G.R.O.W.T.H. pillars (Grateful, Real, Open-Minded, Willingness, Teachable, and Honesty) at your own pace, download the new 2026 Week 1 BeFulfilled Journal Sample PDF and Week 1 Assignment Worksheet, and check off each week as you go.",
      "",
      "We will also send a gentle weekly check-in email at 7:00 AM in your local time zone for Weeks 2 through 12 to help you stay consistent.",
      "",
      "{{courseUrl}}",
      "",
      "Tony",
    ].join("\n"),
    placeholders: ["{{firstName}}", "{{courseUrl}}"],
  },
  {
    key: "signin",
    label: "Sign-In Link Email",
    description: "Sent when an already-enrolled student requests a fresh sign-in link to return to /course.",
    defaultSubject: "Your BeFulfilled Master Class sign-in link",
    defaultBody: [
      "Hi {{firstName}},",
      "",
      "Here is your fresh sign-in link for the BeFulfilled Master Class. It expires in 24 hours and takes you straight back to your 12 weekly lessons and progress tracker.",
      "",
      "{{actionUrl}}",
      "",
      "If you did not ask for this link, you can safely ignore this email.",
      "",
      "Tony",
    ].join("\n"),
    placeholders: ["{{firstName}}", "{{actionUrl}}"],
  },
  ...weeklyTemplates,
];

export const VALID_TEMPLATE_KEYS = new Set<string>(EMAIL_TEMPLATE_META.map((m) => m.key));

export function getTemplateMeta(key: EmailTemplateKey): EmailTemplateMeta {
  return EMAIL_TEMPLATE_META.find((m) => m.key === key)!;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function substitute(template: string, vars: Record<string, string>): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replaceAll(`{{${k}}}`, v);
  }
  return out;
}

export function renderEmailFromTemplate(input: {
  key: EmailTemplateKey;
  firstName: string | null;
  actionUrl: string;
  ctaLabel: string;
  unsubscribeUrl: string;
  override?: EmailTemplateOverride | null;
}): { subject: string; text: string; html: string } {
  const meta = getTemplateMeta(input.key);
  const name = input.firstName?.trim() || "friend";
  const vars: Record<string, string> = {
    firstName: name,
    actionUrl: input.actionUrl,
    courseUrl: input.actionUrl,
  };

  const subject = substitute(input.override?.subject?.trim() || meta.defaultSubject, vars);
  const rawBody = substitute(input.override?.body_text?.trim() || meta.defaultBody, vars);

  const text = [
    rawBody,
    "",
    "---",
    "BeFulfilled Master Class · Tony Grebmeier / TAEO, LLC, 8668 Concord Center Drive, Englewood, CO 80012, USA",
    `Unsubscribe with one click: ${input.unsubscribeUrl}`,
  ].join("\n");

  const paragraphs = rawBody
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);



  const bodyParts = paragraphs.map((block) => {
    if (block === input.actionUrl) {
      return `<p style="margin:22px 0;"><a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;background:#376CBE;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;line-height:1.2;padding:9px 18px;border-radius:6px;white-space:nowrap;">${escapeHtml(input.ctaLabel)}</a></p>`;
    }
    const lines = block
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed === input.actionUrl) {
          return `<a href="${escapeHtml(input.actionUrl)}" style="color:#376CBE;text-decoration:underline;word-break:break-all;">${escapeHtml(input.actionUrl)}</a>`;
        }
        return escapeHtml(line);
      })
      .join("<br />");
    return `<p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#31425A;">${lines}</p>`;
  });

  const hasButton = bodyParts.some((part) => part.includes("padding:9px 18px"));
  if (!hasButton) {
    const fallbackButton = `<p style="margin:22px 0;"><a href="${escapeHtml(input.actionUrl)}" style="display:inline-block;background:#376CBE;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;line-height:1.2;padding:9px 18px;border-radius:6px;white-space:nowrap;">${escapeHtml(input.ctaLabel)}</a></p>`;
    const last = paragraphs[paragraphs.length - 1] ?? "";
    if (/^tony/i.test(last.trim())) bodyParts.splice(bodyParts.length - 1, 0, fallbackButton);
    else bodyParts.push(fallbackButton);
  }
  const bodyHtml = bodyParts.join("");

  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#142033;">
    <div style="max-width:600px;margin:0 auto;padding:32px 20px;">
      <div style="background:#FFFFFF;border:1px solid #D5E3F4;border-radius:18px;padding:32px 28px;">
        <p style="margin:0 0 10px;font-size:11px;font-weight:700;letter-spacing:0.22em;text-transform:uppercase;color:#376CBE;">
          BeFulfilled Master Class
        </p>
        <div style="height:2px;width:44px;background:#376CBE;margin:0 0 24px;border-radius:2px;"></div>
        ${bodyHtml}
      </div>
      <div style="padding:20px 8px 0;text-align:center;font-size:12px;line-height:1.6;color:#31425A;">
        <p style="margin:0 0 4px;">Tony Grebmeier / TAEO, LLC · BeFulfilled Master Class</p>
        <p style="margin:0 0 6px;">8668 Concord Center Drive, Englewood, CO 80012, USA</p>
        <p style="margin:0;">
          <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#376CBE;text-decoration:underline;">Unsubscribe in one click</a>
        </p>
      </div>
    </div>
  </body>
</html>`;

  return { subject, text, html };
}
