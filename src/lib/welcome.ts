export const WELCOME_STORAGE_KEY = "bfmc-welcome";
export const JOURNAL_PRODUCT_URL = "https://www.befulfilledjournal.com/products/be-fulfilled-journal";
export const DEFAULT_JOURNAL_VARIANT_ID = "54979521970459";

export type WelcomeState = {
  firstName?: string;
  journalBonusCode?: string;
  journalDiscountUrl?: string;
};

export function journalCartUrl(code: string, variantId = DEFAULT_JOURNAL_VARIANT_ID): string {
  return `https://www.befulfilledjournal.com/cart/${variantId}:1?discount=${encodeURIComponent(code)}`;
}

export function saveWelcomeState(state: WelcomeState) {
  sessionStorage.setItem(WELCOME_STORAGE_KEY, JSON.stringify(state));
}

export function readWelcomeState(): WelcomeState | null {
  try {
    const raw = sessionStorage.getItem(WELCOME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WelcomeState;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function isProductionHost(hostname = window.location.hostname): boolean {
  return hostname === "befulfilledmasterclass.com" || hostname === "www.befulfilledmasterclass.com";
}
