import type { TabItem } from "../types.ts";

/** The tabs of the examples about an account, and the text of each one's panel. */
export const account: Array<TabItem> = [
	{ value: "profile", label: "Profile" },
	{ value: "billing", label: "Billing" },
	{ value: "security", label: "Security" },
];
export const accountText: Record<string, string> = {
	profile: "Your name, your photo and what people see about you.",
	billing: "Your plan, your card and your invoices.",
	security: "Your password and the devices you're signed in on.",
};

/** The path of each icon, by its tab's value, from Lucide. */
export const icons: Record<string, string> = {
	profile: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2 M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
	inbox:
		"M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
	sent: "m22 2-7 20-4-9-9-4Z M22 2 11 13",
	archive:
		"M3 3h18a1 1 0 0 1 1 1v4H2V4a1 1 0 0 1 1-1 M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8 M10 12h4",
};
