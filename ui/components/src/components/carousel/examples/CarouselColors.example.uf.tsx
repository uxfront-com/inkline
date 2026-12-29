import "virtual:styleframe.css";
import ICarousel from "../styled/ICarousel.uf.tsx";
import { english, PICTURES } from "./rooms";

/**
 * The three colors of the buttons and the count. `neutral` follows the theme, and `light` and `dark` stay
 * the same in both, so each sits on a surface of its own.
 *
 * @requires interactivity
 * @category Components/Data Display/Carousel
 */
export default function CarouselColors() {
	return (
		<div class="_display:grid _gap:md _width:[100%] _max-width:[24rem] _margin-x:auto">
			<div class="_padding:md _border-radius:md">
				<ICarousel ariaLabelledby="flat-neutral" color="neutral" slides={english.slides}>
					{{
						heading: () => (
							<h2 id="flat-neutral" class="_margin:[0] _font-size:md _color:[inherit]">
								Photos, neutral
							</h2>
						),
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
			<div class="_padding:md _border-radius:md _background-color:white _color:black">
				<ICarousel ariaLabelledby="flat-light" color="light" slides={english.slides}>
					{{
						heading: () => (
							<h2 id="flat-light" class="_margin:[0] _font-size:md _color:[inherit]">
								Photos, light
							</h2>
						),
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
			<div class="_padding:md _border-radius:md _background-color:gray-900 _color:white">
				<ICarousel ariaLabelledby="flat-dark" color="dark" slides={english.slides}>
					{{
						heading: () => (
							<h2 id="flat-dark" class="_margin:[0] _font-size:md _color:[inherit]">
								Photos, dark
							</h2>
						),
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
		</div>
	);
}
