/** How long the server takes over "taken", and over anything else, so a later answer comes first. */
const SLOW = 900;
const QUICK = 50;

export const now = (name: string): string => {
	const value = new FormData(document.getElementById("form") as HTMLFormElement).get(name);
	return typeof value === "string" ? value : "";
};

/** What the server says about a username. */
export async function ask(value: string): Promise<string | undefined> {
	const taken = value === "taken";
	await new Promise((done) => {
		setTimeout(done, taken ? SLOW : QUICK);
	});
	return taken ? "This username is taken" : undefined;
}
