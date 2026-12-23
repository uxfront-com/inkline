import type { AvatarBaseProps } from "./types.ts";

/** Each status's word, when the avatar isn't given one in another language. */
const STATUS_LABELS = { online: "Online", away: "Away", busy: "Busy", offline: "Offline" } as const;

/** The avatar's one name: whose it is, then its status's word. Empty when it has neither. */
export function avatarLabel(
	alt: string,
	status: AvatarBaseProps["status"],
	statusLabel: string | undefined,
): string {
	return [alt.trim(), status && (statusLabel || STATUS_LABELS[status])].filter(Boolean).join(", ");
}
