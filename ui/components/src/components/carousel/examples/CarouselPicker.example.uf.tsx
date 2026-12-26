import { ref } from "@uxfront/unframework";

import "virtual:styleframe.css";
import "./CarouselPicker.css";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * Thumbnails the page draws, which set `value`. `aria-current` says which photo shows, and it follows the
 * buttons and a swipe too, since `value` does.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselPicker() {
	const photo = ref("kitchen");

	function show(slide: string) {
		photo.value = slide;
	}

	return (
		<div class="_width:[100%] _max-width:[32rem] _margin-x:auto">
			<ICarousel
				class="carousel-picker"
				label="Photos of the flat"
				slides={english.slides}
				v-model:value={photo.value}
			>
				{{
					slide: (scope) => (
						<img
							class="_display:block _width:[100%] _height:auto _border-radius:md"
							src={PICTURES[scope.slide.value]}
							alt={english.rooms[scope.slide.value]?.alt}
							width="160"
							height="90"
						/>
					),
				}}
			</ICarousel>
			<ul class="carousel-thumbnails" role="list" aria-label="Pick a photo">
				{english.slides.map((slide) => (
					<li key={slide.value}>
						<button
							type="button"
							class="carousel-thumbnail"
							aria-current={slide.value === photo.value ? "true" : undefined}
							onClick={() => show(slide.value)}
						>
							<img
								class="_display:block _width:[100%] _height:auto _border-radius:sm"
								src={PICTURES[slide.value]}
								alt={slide.label}
								width="160"
								height="90"
							/>
						</button>
					</li>
				))}
			</ul>
		</div>
	);
}
