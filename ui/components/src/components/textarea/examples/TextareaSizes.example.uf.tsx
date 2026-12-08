import "virtual:styleframe.css";
import IInput from "../../input/styled/IInput.uf.tsx";
import ITextarea from "../styled/ITextarea.uf.tsx";

/**
 * A textarea of one row at each of the five sizes, beside an Input of the same size, which it lines
 * up with.
 *
 * @category Components/Forms/Textarea
 */
export default function TextareaSizes() {
	return (
		<div class="_display:flex _flex-direction:column _gap:sm _max-width:[28rem]">
			<div class="_display:flex _align-items:[flex-start] _gap:xs">
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-subject-xs" class="_font-size:sm _font-weight:medium">
						Subject (xs)
					</label>
					<IInput id="sizes-subject-xs" size="xs" />
				</div>
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-message-xs" class="_font-size:sm _font-weight:medium">
						Message (xs)
					</label>
					<ITextarea id="sizes-message-xs" size="xs" rows={1} />
				</div>
			</div>
			<div class="_display:flex _align-items:[flex-start] _gap:xs">
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-subject-sm" class="_font-size:sm _font-weight:medium">
						Subject (sm)
					</label>
					<IInput id="sizes-subject-sm" size="sm" />
				</div>
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-message-sm" class="_font-size:sm _font-weight:medium">
						Message (sm)
					</label>
					<ITextarea id="sizes-message-sm" size="sm" rows={1} />
				</div>
			</div>
			<div class="_display:flex _align-items:[flex-start] _gap:xs">
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-subject-md" class="_font-size:sm _font-weight:medium">
						Subject (md)
					</label>
					<IInput id="sizes-subject-md" />
				</div>
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-message-md" class="_font-size:sm _font-weight:medium">
						Message (md)
					</label>
					<ITextarea id="sizes-message-md" rows={1} />
				</div>
			</div>
			<div class="_display:flex _align-items:[flex-start] _gap:xs">
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-subject-lg" class="_font-size:sm _font-weight:medium">
						Subject (lg)
					</label>
					<IInput id="sizes-subject-lg" size="lg" />
				</div>
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-message-lg" class="_font-size:sm _font-weight:medium">
						Message (lg)
					</label>
					<ITextarea id="sizes-message-lg" size="lg" rows={1} />
				</div>
			</div>
			<div class="_display:flex _align-items:[flex-start] _gap:xs">
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-subject-xl" class="_font-size:sm _font-weight:medium">
						Subject (xl)
					</label>
					<IInput id="sizes-subject-xl" size="xl" />
				</div>
				<div class="_display:flex _flex-direction:column _gap:2xs _flex-grow:[1] _flex-basis:[0] _min-width:[0]">
					<label for="sizes-message-xl" class="_font-size:sm _font-weight:medium">
						Message (xl)
					</label>
					<ITextarea id="sizes-message-xl" size="xl" rows={1} />
				</div>
			</div>
		</div>
	);
}
