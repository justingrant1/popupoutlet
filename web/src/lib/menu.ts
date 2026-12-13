import { PHONE_DISPLAY, PHONE_TEL, SUPPORT_EMAIL } from "./seo";
import { H, MERCH } from "./merch";

/** Static menu facts (client-safe: no catalog import). */
export const HANDLES_FOR_MENU = {
  featured: { url: `/products/${H.v16}`, name: MERCH[H.v16].name },
  phone: PHONE_DISPLAY,
  phoneTel: PHONE_TEL,
  email: SUPPORT_EMAIL,
};
