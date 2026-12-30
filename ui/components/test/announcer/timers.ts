// The page's long timers, held still, so a slow machine can't run one before a test looks.
import { onTestFinished, vi } from "vitest";

/** The shortest timer that's held, in milliseconds. Frameworks and the harness need the shorter ones. */
const LONG = 1000;

interface HeldTimer {
	/** When it's due, on the held clock. */
	due: number;
	run: () => void;
}

/**
 * Holds the page's timers of 1,000 ms or more until the test moves their time on, and puts the
 * page's own functions back when the test finishes. Call it before the mount, so no timer starts
 * ahead of it.
 */
export function holdLongTimers(): { advance: (ms: number) => void } {
	const startTimer = window.setTimeout.bind(window);
	const stopTimer = window.clearTimeout.bind(window);
	const held = new Map<number, HeldTimer>();
	let now = 0;
	// The browser's own ids are positive, so a held timer's never matches one.
	let lastId = 0;

	const hold = (handler: (...args: Array<unknown>) => void, delay = 0, ...args: Array<unknown>) => {
		if (delay < LONG) {
			return startTimer(handler, delay, ...args);
		}
		lastId -= 1;
		held.set(lastId, { due: now + delay, run: () => handler(...args) });
		return lastId;
	};
	const letGo = (id?: number) => {
		if (id === undefined || !held.delete(id)) {
			stopTimer(id);
		}
	};
	const spies = [
		vi.spyOn(window, "setTimeout").mockImplementation(hold as typeof window.setTimeout),
		vi.spyOn(window, "clearTimeout").mockImplementation(letGo as typeof window.clearTimeout),
	];
	onTestFinished(() => {
		for (const spy of spies) {
			spy.mockRestore();
		}
	});

	return {
		/** Runs what comes due in the next `ms`, in order, with any long timer that one of them starts. */
		advance(ms) {
			const end = now + ms;
			for (;;) {
				// Sorting keeps the order they started in for two that are due together.
				const [next] = [...held].sort(([, a], [, b]) => a.due - b.due);
				if (!next || next[1].due > end) {
					break;
				}
				const [id, timer] = next;
				held.delete(id);
				now = timer.due;
				timer.run();
			}
			now = end;
		},
	};
}
