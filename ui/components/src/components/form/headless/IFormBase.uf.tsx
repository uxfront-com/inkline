import {
	computed,
	defineEmits,
	defineModel,
	defineSlots,
	isDev,
	nextTick,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IAlertBase from "../../alert/headless/IAlertBase.uf.tsx";
import {
	ANSWERED_EVENT,
	canTakeFocus,
	CHANGED_EVENT,
	CLEARED_EVENT,
	connectForm,
	disconnectForm,
	focusProblem,
	GONE_EVENT,
	holdForm,
	isHeld,
	namesOf,
	READ_EVENT,
	SENT_EVENT,
	settleForm,
	warningsFor,
} from "../layer";
import type { FormChanged } from "../layer.ts";
import type { FormBaseProps, FormError } from "../types.ts";

// A `<form>` that says what's wrong, once, in a place people reach. Attributes, classes, `action` and
// your listeners land on it. It holds no values and no rules: the app checks, and fills in `errors`.
// `novalidate` only turns off the browser's own messages, so each control's `validity` still works.
//
// Focus goes to the summary, a named group, and the alert is inside it: with both on one element, JAWS
// skipped the errors. The status message is always there, since a live region that arrives with its
// text often isn't read.
//
// `../layer.ts` does what needs the page. On Astro, which runs no client code, the form renders its
// errors and posts to its `action`, and nothing more.
export default function IFormBase({
	loading = false,
	status,
	summary = true,
	heading = "There's a problem",
	headingLevel = 2,
	errorLabel = "Error",
	classes,
}: FormBaseProps) {
	/**
	 * Everything that's wrong right now, in the fields' order. The app fills it in, and the Form takes
	 * out what no longer applies.
	 */
	const errors = defineModel<Array<FormError>>("errors", { default: [] });
	const emit = defineEmits<{
		/** People left a control they changed, or changed one that has an error, so it's time to check it. */
		check: [name: string];
	}>();
	const slots = defineSlots<{
		/** The fields and the buttons. */
		default?(): Element;
	}>();
	const root = useTemplateRef<HTMLFormElement>();
	// Kept for the watchers and `onUnmounted`, where the template ref can be empty on some targets.
	let element: HTMLFormElement | undefined;
	let stop: AbortController | undefined;

	// The controls the last submit found wrong, until each is fixed. A page that arrives with errors
	// starts from those. It's a list, and not one "it failed" flag, or an error on leaving a field would
	// join the summary, or bring it back.
	const listed = ref<Array<string>>(namesOf(errors.value));
	// From a submit until its answer, so each failed submit brings a new alert, which is heard again.
	const waiting = ref(false);
	// Whether people have yet to read the summary. Its alert goes after that, or it would speak at each fix.
	const unread = ref(true);

	// Each reads everything first, since a watcher follows them (`UF2015`).
	const shown = computed(() => {
		const all = errors.value;
		const names = listed.value;
		const hidden = waiting.value;
		return hidden ? [] : all.filter((error) => !error.name || names.includes(error.name));
	});
	// An error about the whole form has no field to show it, so it always brings up the summary.
	const hasSummary = computed(() => {
		const list = shown.value;
		return list.length > 0 && (summary || list.some((error) => !error.name));
	});

	// The next one that shows is a new one.
	watch(
		() => hasSummary.value,
		(value) => {
			if (!value) unread.value = true;
		},
	);
	watch(
		() => errors.value,
		(list) => {
			const names = namesOf(list);
			if (listed.value.some((name) => !names.includes(name))) {
				listed.value = listed.value.filter((name) => names.includes(name));
			}
			if (waiting.value && !(element && isHeld(element))) waiting.value = false;
		},
	);
	watch(
		() => loading,
		(value) => {
			if (!element) return;
			if (value) holdForm(element);
			else void settleForm(element);
		},
		{ flush: "post" },
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		stop = new AbortController();
		const { signal } = stop;

		const warn = () => {
			if (isDev) {
				for (const warning of warningsFor(el, errors.value)) console.warn(warning, el);
			}
		};

		el.addEventListener(
			SENT_EVENT,
			() => {
				waiting.value = true;
			},
			{ signal },
		);
		el.addEventListener(
			ANSWERED_EVENT,
			() => {
				listed.value = namesOf(errors.value);
				waiting.value = false;
				if (errors.value.length === 0) return;
				// The errors have to be in the page before focus moves, so screen readers read them.
				void nextTick().then(() => {
					focusProblem(el, errors.value);
					warn();
				});
			},
			{ signal },
		);
		el.addEventListener(
			READ_EVENT,
			() => {
				if (hasSummary.value) unread.value = false;
			},
			{ signal },
		);
		el.addEventListener(
			CHANGED_EVENT,
			(event) => {
				const { name, left } = (event as CustomEvent<FormChanged>).detail;
				if (!left && !namesOf(errors.value).includes(name)) return;
				event.preventDefault();
				emit("check", name);
			},
			{ signal },
		);
		el.addEventListener(
			GONE_EVENT,
			(event) => {
				// A field that's gone can't be fixed, so its error goes with it.
				const gone = (event as CustomEvent<Array<string>>).detail;
				if (namesOf(errors.value).some((name) => gone.includes(name))) {
					errors.value = errors.value.filter((error) => !error.name || !gone.includes(error.name));
				}
			},
			{ signal },
		);
		el.addEventListener(
			CLEARED_EVENT,
			() => {
				if (errors.value.length > 0) errors.value = [];
			},
			{ signal },
		);

		connectForm(el, () => nextTick());
		if (errors.value.length > 0) {
			if (canTakeFocus()) focusProblem(el, errors.value);
			warn();
		}
	});

	onUnmounted(() => {
		stop?.abort();
		if (element) disconnectForm(element);
		element = undefined;
	});

	return (
		<form ref={root} novalidate data-loading={loading ? "" : undefined}>
			{hasSummary.value ? (
				<IAlertBase
					class={classes?.summary}
					data-slot="summary"
					type="error"
					announce={unread.value ? "assertive" : undefined}
					typeLabels={{ error: errorLabel }}
					heading={heading}
					headingLevel={headingLevel}
					role="group"
					aria-label={heading}
					tabindex="-1"
				>
					<ul>
						{shown.value.map((error) => (
							<li key={`${error.name ?? ""} ${error.message}`}>
								{error.name ? (
									<a href={`#${error.id ?? error.name}`} data-name={error.name}>
										{error.message}
									</a>
								) : (
									<span>{error.message}</span>
								)}
							</li>
						))}
					</ul>
				</IAlertBase>
			) : null}
			{slots.default?.()}
			<p data-slot="status" role="status">
				{shown.value.length > 0 && !hasSummary.value ? heading : status}
			</p>
		</form>
	);
}
