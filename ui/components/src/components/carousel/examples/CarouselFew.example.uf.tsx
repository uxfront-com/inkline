import "virtual:styleframe.css";
import "./CarouselFew.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * Two photos that fit side by side at any width, so there's nothing to press: no buttons, no count and no
 * tab stop on the list.
 *
 * @category Components/Data Display/Carousel
 */
export default function CarouselFew() {
	return (
		<div class="_width:[100%] _max-width:[32rem] _margin-x:auto">
			<ICarousel
				class="carousel-few"
				label="Photos of the flat"
				slides={english.slides.slice(0, 2)}
			>
				{{
					slide: (scope) => (
						<>
							<img
								class="_display:block _width:[100%] _height:auto _border-radius:md"
								src={PICTURES[scope.slide.value]}
								alt={english.rooms[scope.slide.value]?.alt}
								width="160"
								height="90"
							/>
							<ILink class="_margin-top:xs _font-size:sm" href={`#${scope.slide.value}`}>
								{english.rooms[scope.slide.value]?.link}
							</ILink>
						</>
					),
				}}
			</ICarousel>
		</div>
	);
}
