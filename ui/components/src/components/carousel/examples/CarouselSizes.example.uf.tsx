import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * The three sizes, `sm`, `md` and `lg`, which are the buttons' and the count's. The slides are as wide in
 * each.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselSizes() {
	return (
		<div class="_display:grid _gap:xl _width:[100%] _max-width:[24rem] _margin-x:auto">
			<ICarousel label="Photos, small" size="sm" slides={english.slides}>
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
			<ICarousel label="Photos, medium" size="md" slides={english.slides}>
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
			<ICarousel label="Photos, large" size="lg" slides={english.slides}>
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
