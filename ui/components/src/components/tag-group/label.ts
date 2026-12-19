// The Tag Group's label templates, apart from `removal.ts`, since the markup fills them on every
// target, Astro included, and Astro's package leaves the live region out.

/** `template` with each `{label}` replaced by `label`, like `"Remove {label}"`. */
export function fillLabel(template: string, label: string): string {
	return template.replaceAll("{label}", label);
}
