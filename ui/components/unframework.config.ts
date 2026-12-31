import { unframeworkConfig } from "@inkline/shared/config/unframework";
import type { UnframeworkConfig } from "@uxfront/unframework/config";

export default {
	...unframeworkConfig(import.meta.dirname),
	preview: {
		// The full preview in production shows each framework's preview by URL, and a preview takes
		// messages only from the pages it lists: without this, the full preview has no controls and no
		// components. It names Inkline's own site, so it stays out of `@inkline/shared`.
		shells: ["https://preview.inkline.io"],
	},
} satisfies UnframeworkConfig;
