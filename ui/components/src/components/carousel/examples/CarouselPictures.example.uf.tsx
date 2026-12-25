import "virtual:styleframe.css";
import "./CarouselPictures.css";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * Whole pictures, one at a time, for a design that needs them. One class sets `--carousel--slide--width`
 * to the width of the list, so only the count and the buttons say that there are more.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselPictures() {
	return (
		<div class="_width:[100%] _max-width:[32rem] _margin-x:auto">
			<ICarousel class="carousel-pictures" label="Photos of the flat" slides={english.slides}>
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
		</div>
	);
}
