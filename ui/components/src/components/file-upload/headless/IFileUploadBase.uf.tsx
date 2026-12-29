import {
	computed,
	defineEmits,
	defineModel,
	defineSlots,
	isDev,
	onMounted,
	onUnmounted,
	ref,
	useTemplateRef,
	watch,
} from "@uxfront/unframework";
import type { Element } from "@uxfront/unframework";

import IButtonBase from "../../button/headless/IButtonBase.uf.tsx";
import IProgressBase from "../../progress/headless/IProgressBase.uf.tsx";
import { keepFile } from "../files";
import {
	connectUpload,
	disconnectUpload,
	drawn,
	fillInput,
	focusAfter,
	focusInvalid,
	guardPage,
	inputOf,
	isOff,
	isOver,
	labelIdOf,
	noteAdded,
	noteRetry,
	onFormReset,
	openPicker,
	pickedFrom,
	pickedIn,
	pressedAt,
	say,
	settleFiles,
} from "../layer";
import {
	checkFiles,
	copyOf,
	fileRows,
	fill,
	isUploading,
	joinIds,
	keyOf,
	labelsFor,
	listProblems,
	rowSize,
	summary,
	usageProblems,
} from "../state";
import type { Picked } from "../state.ts";
import type { FileUploadBaseProps, FileUploadItem } from "../types.ts";

// A native `<input type="file">`, which holds the files a form sends, with a button in front of it, an
// area to drop files on and a list of them. `state.ts` works out what it shows and takes, `files.ts`
// keeps the browser's `File`s, and `layer.ts` does what it does in the page.
//
// The server can't open a picker or list what people choose, so it sends the native input alone. The
// script puts the area in its place as it starts, and takes the files people chose before that. On Astro,
// which runs no client code, the native input is what people get, and its form sends the same files.
//
// The input is beside the area, so it's never replaced and never loses its files, and it's hidden from a
// script. The listeners are on the root, added once it's mounted, since the area comes and goes with
// `readonly`. Each change is in the input before any state, since a form can be sent in the same task.
export default function IFileUploadBase({
	id,
	name,
	form,
	accept,
	multiple = false,
	maxSize,
	maxFiles,
	capture,
	locale = "en-US",
	required = false,
	disabled = false,
	readonly = false,
	size = "md",
	ariaLabel,
	ariaLabelledby,
	ariaDescribedby,
	ariaInvalid = false,
	labels,
	classes,
}: FileUploadBaseProps) {
	/** The files, in order: the ones people added, and the ones already on your server. */
	const files = defineModel<Array<FileUploadItem>>("files", { default: [] });
	const emit = defineEmits<{
		/** People removed a file, or a new one took its place. Delete it from your server once they save. */
		remove: [id: string];
		/** The same, for a file that was uploading, so stop sending it. */
		cancel: [id: string];
		/** People pressed "Try again" on a file that failed. */
		retry: [id: string];
	}>();
	const slots = defineSlots<{
		/** The icon in the area. */
		icon?(): Element;
	}>();
	const root = useTemplateRef<HTMLDivElement>();
	// Kept for `onUnmounted`, where the template ref is already empty on some targets.
	let element: HTMLElement | undefined;
	let controller: AbortController | undefined;
	/** The list as it is now. An app that binds `files` hands a change back only on its next draw. */
	let current = files.value;

	const scripted = ref(false);
	const dragging = ref(false);
	/** What the last try broke, with a line for each limit. */
	const refused = ref<Array<string>>([]);
	/** Whether a form was stopped, since it's empty and required. */
	const wasMissing = ref(false);
	const labelId = ref("");

	const words = computed(() => labelsFor(labels, multiple));
	const rows = computed(() => fileRows(files.value, words.value, locale));
	const isRequired = computed(() => required && !readonly && files.value.length === 0);
	const isMissing = computed(() => wasMissing.value && isRequired.value && !disabled);
	/** People can't fix anything in a field they can't change. */
	const errors = computed(() =>
		disabled || readonly
			? []
			: isMissing.value
				? [...refused.value, words.value.required]
				: refused.value,
	);

	onMounted(() => {
		const el = root.value;
		if (!el) return;
		element = el;
		controller = new AbortController();
		const { signal } = controller;
		const first = copyOf(files.value);
		current = files.value;

		// Counts the changes, to tell the latest one. The lists can't: Svelte keeps a proxy of the one it's given.
		let changes = 0;

		// These are in here, and not in the component, since Qwik makes a component's function async for a
		// listener, and the form could be sent before it.
		const change = (next: Array<FileUploadItem>) => {
			changes += 1;
			const turn = changes;
			current = next;
			fillInput(el, next);
			files.value = next;
			// The app can turn a change down, and then nothing here has changed.
			drawn(() => {
				if (signal.aborted || turn !== changes) return;
				current = files.value;
				fillInput(el, current);
			});
		};
		/** Tells the app that a file has left the list. */
		const tellGone = (item: FileUploadItem) => {
			if (isUploading(item)) emit("cancel", item.id);
			else emit("remove", item.id);
		};
		/** Takes what people chose, dropped or pasted. The files that fit go in, whatever else came with them. */
		const take = (picked: Picked) => {
			const before = current;
			const held = multiple ? before : [];
			const max = multiple ? (maxFiles ?? Infinity) : 1;
			const limits = { accept, maxSize, maxFiles: max, room: max - held.length };
			const { fitting, errors: wrong } = checkFiles(picked, limits, words.value, locale);
			const added = fitting.map((file) => ({
				id: keepFile(file),
				name: file.name,
				size: file.size,
			}));
			refused.value = wrong;
			wasMissing.value = false;
			noteAdded(el, added);
			if (added.length > 0) change([...held, ...added]);
			// The picker has put its own choice in the input.
			else fillInput(el, before);
			const news = added.length
				? [
						summary(
							added.map((item) => item.name),
							words.value.added,
							words.value.addedMany,
							locale,
						),
						...wrong,
					]
				: wrong;
			if (news.length > 0) say(el, news.join(". "));
			if (multiple || added.length === 0) return;
			for (const item of before) tellGone(item);
		};
		const remove = (item: FileUploadItem) => {
			const index = current.findIndex((one) => one.id === item.id);
			// What was refused stays until the next try: people often make room for the file it names.
			wasMissing.value = false;
			change(current.filter((one) => one.id !== item.id));
			say(el, fill(words.value.removed, { name: item.name }));
			tellGone(item);
			drawn(() => focusAfter(el, index));
		};

		connectUpload(el, files.value, words.value, locale);
		labelId.value = labelIdOf(el);
		scripted.value = true;
		const early = pickedIn(el);
		// Files people chose before the script go by the same rules.
		if (early.files.length > 0) take(early);
		// A form step people come back to starts with a new, empty input.
		else fillInput(el, files.value);

		guardPage(el, signal);
		onFormReset(
			el,
			() => {
				refused.value = [];
				wasMissing.value = false;
				if (JSON.stringify(files.value) === JSON.stringify(first)) fillInput(el, files.value);
				else change(copyOf(first));
			},
			signal,
		);
		el.addEventListener(
			"change",
			(event) => {
				if (event.target !== inputOf(el)) return;
				const picked = pickedIn(el);
				// Some browsers empty the input when people close the picker, and that isn't a choice.
				if (picked.files.length > 0 && !readonly && !isOff(el)) take(picked);
				else fillInput(el, current);
			},
			{ signal },
		);
		// The picker's own `cancel` bubbles, and a dialog around it would take that for its own.
		inputOf(el).addEventListener("cancel", (event) => event.stopPropagation(), { signal });
		el.addEventListener(
			"click",
			(event) => {
				if (event.target === inputOf(el)) {
					// The label still points at the native input, so a press on it would open a read-only one.
					if (readonly) event.preventDefault();
					return;
				}
				const press = pressedAt(event.target);
				if (!press) return;
				if (press.action === "choose") {
					openPicker(el);
					return;
				}
				const item = current.find((one) => one.id === press.id);
				if (!item) return;
				if (press.action === "remove") {
					remove(item);
					return;
				}
				noteRetry(el, item.id);
				emit("retry", item.id);
			},
			{ signal },
		);
		el.addEventListener(
			"dragover",
			(event) => {
				const takes = !readonly && !isOff(el);
				if (isOver(event, takes)) dragging.value = takes;
			},
			{ signal },
		);
		el.addEventListener(
			"dragleave",
			(event) => {
				// It also fires as the pointer goes from one part to the next.
				if (!el.contains(event.relatedTarget as Node | null)) dragging.value = false;
			},
			{ signal },
		);
		el.addEventListener(
			"drop",
			(event) => {
				dragging.value = false;
				const picked = pickedFrom(event.dataTransfer);
				if (!picked) return;
				event.preventDefault();
				if (!readonly && !isOff(el)) take(picked);
			},
			{ signal },
		);
		el.addEventListener(
			"paste",
			(event) => {
				const picked = pickedFrom(event.clipboardData);
				if (!picked || readonly || isOff(el)) return;
				event.preventDefault();
				take(picked);
			},
			{ signal },
		);
		el.addEventListener(
			"invalid",
			(event) => {
				if (event.target !== inputOf(el)) return;
				event.preventDefault();
				wasMissing.value = true;
				focusInvalid(el);
			},
			// It doesn't bubble.
			{ signal, capture: true },
		);
		if (isDev) {
			const isNamed = !!(ariaLabel || ariaLabelledby || labelIdOf(el));
			for (const problem of [
				...usageProblems(isNamed, multiple, maxFiles),
				...listProblems(files.value),
			]) {
				console.warn(`[IFileUpload] ${problem}`, el);
			}
		}
	});

	const settle = () => {
		if (!element) return;
		current = files.value;
		settleFiles(element, files.value, words.value, locale);
	};
	// Every new list, since the next change starts from it, and would undo a picture or a progress it missed.
	watch(
		() => files.value,
		() => settle(),
		{ flush: "post" },
	);
	// A Vue or a Svelte app can also change a file in the list it already gave. No case here can (UF2004).
	watch(
		() => keyOf(files.value),
		() => settle(),
		{ flush: "post" },
	);

	onUnmounted(() => {
		controller?.abort();
		if (element) disconnectUpload(element);
		element = undefined;
	});

	return (
		<div
			ref={root}
			data-size={size}
			data-readonly={readonly ? "" : undefined}
			data-dragging={dragging.value ? "" : undefined}
		>
			{/* The button does what a press here does, so there's no second control for the keyboard. */}
			{scripted.value && !readonly ? (
				<div data-slot="area">
					<span data-slot="icon" aria-hidden="true">
						{slots.icon?.() ?? (
							<svg
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
							</svg>
						)}
					</span>
					<IButtonBase
						class={classes?.choose}
						data-slot="choose"
						id={`${id}-choose`}
						label={words.value.choose}
						size={size}
						disabled={disabled}
						ariaLabel={ariaLabel ? `${words.value.choose} ${ariaLabel}` : undefined}
						aria-labelledby={
							ariaLabel ? undefined : joinIds(`${id}-choose`, ariaLabelledby || labelId.value)
						}
						ariaDescribedby={joinIds(ariaDescribedby, `${id}-message`)}
					/>
					<span data-slot="hint">{words.value.drop}</span>
				</div>
			) : null}
			<input
				type="file"
				data-slot="control"
				id={id}
				name={name}
				form={form}
				accept={accept}
				multiple={multiple}
				capture={capture}
				required={isRequired.value}
				disabled={disabled || (readonly && !scripted.value)}
				aria-label={ariaLabel}
				aria-labelledby={ariaLabelledby}
				aria-describedby={ariaDescribedby}
				aria-invalid={ariaInvalid || isMissing.value ? "true" : undefined}
			/>
			{/* It isn't a live region: what's wrong is announced along with what was added, in one message. */}
			<div data-slot="message" id={`${id}-message`}>
				{errors.value.map((error) => (
					<p key={error}>{error}</p>
				))}
			</div>
			{/* Safari drops the role of a list with no markers, so it's written out. */}
			{rows.value.length > 0 ? (
				<ul data-slot="list" role="list" aria-label={words.value.list}>
					{rows.value.map((row) => (
						<li
							key={row.key}
							data-slot="item"
							data-file={row.item.id}
							data-status={row.item.status}
						>
							{/* A picture that can be dragged would drop back in as a new file. */}
							{row.item.image ? (
								<img data-slot="preview" src={row.item.image} alt="" draggable="false" />
							) : null}
							{row.item.href ? (
								<a data-slot="name" dir="auto" href={row.item.href}>
									{row.item.name}
								</a>
							) : (
								<span data-slot="name" dir="auto">
									{row.item.name}
								</span>
							)}
							{row.size === undefined ? null : <span data-slot="size">{row.size}</span>}
							{row.isUploading ? (
								<IProgressBase
									class={classes?.progress}
									data-slot="progress"
									size="sm"
									value={row.item.progress}
									label={row.uploadingLabel}
								>
									{{
										indicator: () => (
											<div class={classes?.indicator} data-slot="indicator" aria-hidden="true" />
										),
									}}
								</IProgressBase>
							) : null}
							{row.item.status === "done" ? (
								<span data-slot="status">{words.value.done}</span>
							) : null}
							{row.error === undefined ? null : <span data-slot="error">{row.error}</span>}
							{row.error !== undefined && scripted.value && !readonly ? (
								<IButtonBase
									class={classes?.retry}
									data-slot="retry"
									label={row.retryLabel}
									size={rowSize(size)}
									disabled={disabled}
								/>
							) : null}
							{scripted.value && !readonly ? (
								<IButtonBase
									class={classes?.remove}
									data-slot="remove"
									label={row.removeLabel}
									size={rowSize(size)}
									iconOnly={true}
									disabled={disabled}
								>
									{{
										leading: () => (
											<svg
												viewBox="0 0 24 24"
												width="1em"
												height="1em"
												fill="none"
												stroke="currentColor"
												stroke-width="2"
												stroke-linecap="round"
											>
												<path d="M18 6 6 18M6 6l12 12" />
											</svg>
										),
									}}
								</IButtonBase>
							) : null}
						</li>
					))}
				</ul>
			) : null}
		</div>
	);
}
