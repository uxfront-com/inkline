import "virtual:styleframe.css";
import "./CarouselCards.css";
import ICard from "../../card/styled/ICard.uf.tsx";
import ICarousel from "../styled/ICarousel.uf.tsx";

const flats = [
	{ value: "harbor", label: "Harbor Street 4" },
	{ value: "mill", label: "Mill Lane 12" },
	{ value: "station", label: "Station Road 1" },
	{ value: "park", label: "Park View 9" },
	{ value: "bridge", label: "Bridge Street 30" },
	{ value: "chapel", label: "Chapel Hill 7" },
];
const texts: Record<string, string> = {
	harbor: "Two rooms, near the water.",
	mill: "Three rooms and a balcony.",
	station: "One room over the bakery.",
	park: "Four rooms, with a garden.",
	bridge: "Two rooms on the top floor.",
	chapel: "Three rooms in an old school.",
};

/**
 * Cards of one width, as many as fit. Next goes to the first card that isn't all in view, and the count
 * says which ones are.
 *
 * @category Components/Data Display/Carousel
 */
export default function CarouselCards() {
	return (
		<ICarousel class="carousel-cards" ariaLabelledby="flats" slides={flats}>
			{{
				heading: () => (
					<h2 id="flats" class="_margin:[0] _font-size:lg">
						Flats you might like
					</h2>
				),
				slide: (scope) => (
					<ICard heading={scope.slide.label} headingLevel={3}>
						<p>{texts[scope.slide.value]}</p>
					</ICard>
				),
			}}
		</ICarousel>
	);
}
