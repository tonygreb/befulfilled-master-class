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
    description: "Sent immediately when a student signs up so they can verify their inbox and open all 12 weeks.",
    defaultSubject: "Confirm your email for the BeFulfilled Master Class",
    defaultBody: [
      "Hi {{firstName}},",
      "",
      "Thank you for signing up for the BeFulfilled Master Class with Tony Grebmeier.",
      "",
      "Click the button below to confirm your email address and get immediate, self-paced access to all 12 weekly video lessons across the six G.R.O.W.T.H. pillars plus your printable Week 1 BeFulfilled Journal Sample and worksheet.",
      "",
      "Joining also includes a welcome gift: the BeFulfilled Journal at 50% off, $15 instead of $30 for one journal.",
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
    defaultSubject: "Welcome to the BeFulfilled Master Class",
    defaultBody: [
      "Hi {{firstName}},",
      "",
      "You are officially in, and all 12 weekly lessons of the BeFulfilled Master Class are open for you right now.",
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

const FONT_STACK = "Poppins,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const LOGO_URL = "https://cdn.shopify.com/s/files/1/1073/1703/5291/files/bf-logo-dark.png?v=1798135444";
const BUTTON_MARKER = "data-email-button";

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

function buttonHtml(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px auto;"><tr><td bgcolor="#376CBE" style="background:#376CBE;border-radius:8px;"><a ${BUTTON_MARKER}="1" href="${escapeHtml(href)}" style="display:inline-block;background:#376CBE;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;line-height:1.2;padding:12px 22px;border-radius:8px;white-space:nowrap;letter-spacing:0.04em;text-transform:uppercase;">${escapeHtml(label)}</a></td></tr></table>`;
}

/**
 * Shared white layout for every BeFulfilled Master Class email.
 * Table-based with inline styles so it renders the same in Gmail and Apple Mail.
 */
export function renderEmailLayout(input: {
  title: string;
  preview?: string;
  bodyHtml: string;
  unsubscribeUrl?: string | null;
  headerLabel?: string;
}): string {
  const footerLines = [
    `<p style="margin:0 0 4px;">BeFulfilled Master Class &middot; TAEO, LLC</p>`,
    `<p style="margin:0 0 10px;">8668 Concord Center Drive, Englewood, CO 80012, USA</p>`,
  ];
  if (input.unsubscribeUrl) {
    footerLines.push(
      `<p style="margin:0;"><a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#57534E;text-decoration:underline;">Unsubscribe in one click</a></p>`,
    );
  }
  const preview = input.preview
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(input.preview)}</div>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${escapeHtml(input.title)}</title>
  </head>
  <body style="margin:0;padding:0;background:#FFFFFF;color:#1B2433;font-family:${FONT_STACK};">
    ${preview}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="background:#FFFFFF;">
      <tr>
        <td align="center" style="padding:36px 16px 20px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#FFFFFF" style="max-width:600px;background:#FFFFFF;">
            <tr>
              <td align="center" style="padding:0 24px 18px;">
                <img src="${LOGO_URL}" alt="BeFulfilled" width="168" height="34" style="display:block;width:168px;height:auto;border:0;" />
              </td>
            </tr>
            <tr>
              <td align="center" style="padding:0 24px 8px;font-family:${FONT_STACK};font-size:12px;font-weight:600;letter-spacing:0.16em;text-transform:uppercase;color:#376CBE;">
                ${escapeHtml(input.headerLabel ?? "BeFulfilled Master Class")}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 24px 8px;font-family:${FONT_STACK};font-size:16px;line-height:1.7;color:#1B2433;">
                ${input.bodyHtml}
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
            <tr>
              <td align="center" style="padding:20px 24px 8px;font-family:${FONT_STACK};font-size:12px;line-height:1.7;color:#6B7280;">
                ${footerLines.join("\n                ")}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

const WELCOME_GIFT_HEADING = "Your welcome gift: 50% off the BeFulfilled Journal";

function welcomeGiftBody(code: string): string {
  return [
    WELCOME_GIFT_HEADING,
    "",
    "Thanks for joining the Master Class. To help you get the most out of it, here's a gift from me. Use the single-use code below to get one BeFulfilled Journal for $15, half off the usual $30. The code works once, for a single journal. It's 200 pages built to carry you through 90 days of planning your day, closing your day, and writing down what you're grateful for. It's a great place to work through each week's lesson.",
    "",
    code,
    "",
    "Glad you're here. Let's grow.",
  ].join("\n");
}

export function renderEmailFromTemplate(input: {
  key: EmailTemplateKey;
  firstName: string | null;
  actionUrl: string;
  ctaLabel: string;
  unsubscribeUrl: string;
  override?: EmailTemplateOverride | null;
  journalBonusCode?: string | null;
  journalDiscountUrl?: string | null;
}): { subject: string; text: string; html: string } {
  const meta = getTemplateMeta(input.key);
  const name = input.firstName?.trim() || "friend";
  const code = input.journalBonusCode?.trim() || "";
  const vars: Record<string, string> = {
    firstName: name,
    actionUrl: input.actionUrl,
    courseUrl: input.actionUrl,
    code,
  };

  const subject = substitute(input.override?.subject?.trim() || meta.defaultSubject, vars);
  let rawBody = substitute(input.override?.body_text?.trim() || meta.defaultBody, vars);
  if (input.key === "welcome" && code && !rawBody.includes(code)) {
    rawBody = `${rawBody}\n\n${welcomeGiftBody(code)}`;
  }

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

  const pStyle = `margin:0 0 16px;font-size:16px;line-height:1.7;color:#1B2433;`;

  const bodyParts = paragraphs.map((block) => {
    if (block === input.actionUrl) {
      return buttonHtml(input.actionUrl, input.ctaLabel);
    }
    if (code && block === code) {
      return `<p style="margin:8px 0 16px;font-size:22px;line-height:1.4;font-weight:600;letter-spacing:0.08em;color:#376CBE;">${escapeHtml(code)}</p>`;
    }
    if (input.journalDiscountUrl && block === "Glad you're here. Let's grow.") {
      return `${buttonHtml(input.journalDiscountUrl, "Claim My 50% Off")}<p style="${pStyle}">Glad you're here. Let's grow.</p>`;
    }
    const lines = block
      .split("\n")
      .map((line) => {
        const trimmed = line.trim();
        if (trimmed === input.actionUrl) {
          return `<a href="${escapeHtml(input.actionUrl)}" style="color:#2458A6;text-decoration:underline;word-break:break-all;">${escapeHtml(input.actionUrl)}</a>`;
        }
        return escapeHtml(line);
      })
      .join("<br />");
    return `<p style="${pStyle}">${lines}</p>`;
  });

  const hasButton = bodyParts.some((part) => part.includes(BUTTON_MARKER));
  if (!hasButton) {
    const fallbackButton = buttonHtml(input.actionUrl, input.ctaLabel);
    const last = paragraphs[paragraphs.length - 1] ?? "";
    if (/^tony/i.test(last.trim())) bodyParts.splice(bodyParts.length - 1, 0, fallbackButton);
    else bodyParts.push(fallbackButton);
  }
  const bodyHtml = bodyParts.join("\n");

  const html = renderEmailLayout({
    title: subject,
    bodyHtml,
    unsubscribeUrl: input.unsubscribeUrl,
  });

  return { subject, text, html };
}
