import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * Five photos with a link in each, with every prop but its name and its slides left to its default. The
 * edge of the next photo shows that there are more.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselPlayground() {
	return (
		<div class="_width:[100%] _max-width:[32rem] _margin-x:auto">
			<ICarousel ariaLabelledby="flat" slides={english.slides}>
				{{
					heading: () => (
						<h2 id="flat" class="_margin:[0] _font-size:lg">
							{english.heading}
						</h2>
					),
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
