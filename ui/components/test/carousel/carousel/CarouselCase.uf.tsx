import { ref, watch } from "@uxfront/unframework";

import ICarousel from "../../../src/components/carousel/styled/ICarousel.uf.tsx";

const ROOMS = ["Kitchen", "Hall", "Bathroom", "Garden", "Attic", "Cellar", "Porch", "Study"];
const roomsOf = (total: number) =>
	ROOMS.slice(0, total).map((label, index) => ({ value: `s${index + 1}`, label }));

export interface CarouselCaseProps {
	total?: number;
	/** The slide the page starts on. */
	start?: string;
	dir?: "ltr" | "rtl";
	/** A class of the page's own, which sets how wide the list and its slides are. */
	look?: string;
	/** What's in each slide. */
	kind?: "link" | "field" | "button";
	color?: "light" | "dark" | "neutral";
	size?: "sm" | "md" | "lg";
	/** The page hides it at first, as a closed tab does. */
	closed?: boolean;
	persian?: boolean;
}

export default function CarouselCase({
	total = 5,
	start = "",
	dir = "ltr",
	look = "",
	kind = "link",
	color,
	size,
	closed = false,
	persian = false,
}: CarouselCaseProps) {
	const value = ref(start);
	const slides = ref(roomsOf(total));
	const hidden = ref(closed);
	const wide = ref(false);
	/** Every value there's been since the start, the Carousel's and the page's own. */
	const changes = ref<Array<string>>([]);
	watch(
		() => value.value,
		(next) => {
			changes.value = [...changes.value, next];
		},
	);

	return (
		<div dir={dir}>
			<button
				type="button"
				data-test="fourth"
				onClick={() => {
					value.value = "s4";
				}}
			>
				fourth
			</button>
			<button
				type="button"
				data-test="last"
				onClick={() => {
					value.value = `s${total}`;
				}}
			>
				last
			</button>
			<button
				type="button"
				data-test="unknown"
				onClick={() => {
					value.value = "nope";
				}}
			>
				unknown
			</button>
			<button
				type="button"
				data-test="hide"
				onClick={() => {
					hidden.value = !hidden.value;
				}}
			>
				hide
			</button>
			<button
				type="button"
				data-test="wide"
				onClick={() => {
					wide.value = !wide.value;
				}}
			>
				wide
			</button>
			<button
				type="button"
				data-test="before"
				onClick={() => {
					slides.value = [{ value: "s0", label: "Porch" }, ...slides.value];
				}}
			>
				before
			</button>
			<button
				type="button"
				data-test="after"
				onClick={() => {
					slides.value = [...slides.value, { value: "s9", label: "Loft" }];
				}}
			>
				after
			</button>
			<button
				type="button"
				data-test="drop-first"
				onClick={() => {
					slides.value = slides.value.slice(1);
				}}
			>
				drop first
			</button>
			<button
				type="button"
				data-test="drop-last"
				onClick={() => {
					slides.value = slides.value.slice(0, -1);
				}}
			>
				drop last
			</button>
			<button
				type="button"
				data-test="drop-second"
				onClick={() => {
					slides.value = slides.value.filter((slide) => slide.value !== "s2");
				}}
			>
				drop second
			</button>
			<output data-test="value">{value.value}</output>
			<output data-test="changes">{changes.value.join(" ")}</output>
			<div class={`${hidden.value ? "closed" : "open"} ${wide.value ? "wide" : ""}`}>
				<ICarousel
					class={look}
					ariaLabelledby="photos"
					color={color}
					size={size}
					locale={persian ? "fa-IR" : "en-US"}
					labels={
						persian
							? {
									previous: "قبلی",
									next: "بعدی",
									slides: "اسلایدها",
									count: "{current} از {total}",
									changed: "{label}، {count}",
								}
							: undefined
					}
					slides={slides.value}
					v-model:value={value.value}
				>
					{{
						heading: () => <h2 id="photos">Photos</h2>,
						slide: (scope) =>
							kind === "field" ? (
								<input aria-label={scope.slide.label} />
							) : kind === "button" ? (
								<button
									type="button"
									data-test="to-fourth"
									onClick={() => {
										value.value = "s4";
									}}
								>
									{scope.slide.label}
								</button>
							) : (
								<a href={`#${scope.slide.value}`}>{scope.slide.label}</a>
							),
					}}
				</ICarousel>
			</div>
			<button type="button" data-test="end">
				end
			</button>
		</div>
	);
}
