import "virtual:styleframe.css";
import ILink from "../../link/styled/ILink.uf.tsx";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { german, persian, PICTURES } from "./rooms";

/**
 * German, and Persian, right to left and with its own digits. `locale` writes the numbers, `labels` has the
 * Carousel's words, and the page's `dir` mirrors the slides, the buttons and the arrow keys.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselLanguages() {
	return (
		<div class="_display:grid _grid-template-columns:[repeat(auto-fit,minmax(min(16rem,100%),1fr))] _gap:xl">
			<ICarousel
				lang="de"
				locale="de-DE"
				labels={german.labels}
				ariaLabelledby="wohnung"
				slides={german.slides}
			>
				{{
					heading: () => (
						<h2 id="wohnung" class="_margin:[0] _font-size:md">
							{german.heading}
						</h2>
					),
					slide: (scope) => (
						<>
							<img
								class="_display:block _width:[100%] _height:auto _border-radius:md"
								src={PICTURES[scope.slide.value]}
								alt={german.rooms[scope.slide.value]?.alt}
								width="160"
								height="90"
							/>
							<ILink class="_margin-top:xs _font-size:sm" href={`#${scope.slide.value}`}>
								{german.rooms[scope.slide.value]?.link}
							</ILink>
						</>
					),
				}}
			</ICarousel>
			<ICarousel
				lang="fa"
				dir="rtl"
				locale="fa-IR"
				labels={persian.labels}
				ariaLabelledby="apartment"
				slides={persian.slides}
			>
				{{
					heading: () => (
						<h2 id="apartment" class="_margin:[0] _font-size:md">
							{persian.heading}
						</h2>
					),
					slide: (scope) => (
						<>
							<img
								class="_display:block _width:[100%] _height:auto _border-radius:md"
								src={PICTURES[scope.slide.value]}
								alt={persian.rooms[scope.slide.value]?.alt}
								width="160"
								height="90"
							/>
							<ILink class="_margin-top:xs _font-size:sm" href={`#${scope.slide.value}`}>
								{persian.rooms[scope.slide.value]?.link}
							</ILink>
						</>
					),
				}}
			</ICarousel>
		</div>
	);
}
