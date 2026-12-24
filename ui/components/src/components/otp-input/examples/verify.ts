/** How long the check takes, in milliseconds. */
const CHECK_TIME = 800;

/**
 * Stands in for the server: `123456` is right, `000000` has expired and anything else is wrong.
 * Returns an error message, or an empty string for the right code.
 */
export async function verify(code: string): Promise<string> {
	await new Promise((resolve) => {
		setTimeout(resolve, CHECK_TIME);
	});
	if (code === "123456") {
		return "";
	}
	return code === "000000"
		? "That code has expired. Send a new one."
		: "That code isn't right. Check the message and try again.";
}
