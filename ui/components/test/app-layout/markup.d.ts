/** A server render's stored markup, which Vite hands a test as text. */
declare module "*.html?raw" {
	const markup: string;
	export default markup;
}
