import { describeTargets, it, mount, mountScenario } from "@unframework.dev/testing";
import { expect } from "vitest";
import { userEvent } from "vitest/browser";

import "virtual:styleframe.css";
import FormCase from "./FormCase.uf.tsx";
import { valueIn } from "./rules";

const interactive = { requires: ["interactivity"] } as const;

const $ = <T extends HTMLElement = HTMLInputElement>(selector: string) =>
	document.querySelector<T>(selector)!;
const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? "";
const button = (name: string) =>
	[...document.querySelectorAll("button")].find((found) => found.textContent?.trim() === name)!;
const SUMMARY = '#form [data-slot="summary"]';
const summary = () => document.querySelector<HTMLElement>(SUMMARY);
const alertIn = () => document.querySelector(`${SUMMARY} [role="alert"]`);
const links = () =>
	[...document.querySelectorAll(`${SUMMARY} a`)].map((link) => link.textContent.trim());
const status = () => text('#form > [data-slot="status"]');
const checks = () => text("#checks");
/** Longer than a check or a move of focus takes, for what mustn't happen. */
const settle = (time = 250) =>
	new Promise((done) => {
		setTimeout(done, time);
	});

const send = () => userEvent.click(button("Send"));
const failed = () => expect.poll(() => document.activeElement === summary()).toBe(true);

/** Types in a field in no time, for what has to happen in the same task. */
function type(selector: string, value: string) {
	$(selector).value = value;
	$(selector).dispatchEvent(new Event("input", { bubbles: true }));
}

/** Fills in every field, so the form passes its check. */
async function fill(name = "Ada") {
	await userEvent.fill($("#name"), name);
	await userEvent.fill($("#email"), "ada@example.com");
	await userEvent.click($('[name="delivery"][value="post"]'));
	await userEvent.click($('[name="days"][value="mon"]'));
	const plan = $<HTMLSelectElement>('select[name="plan"]');
	plan.value = "a";
	plan.dispatchEvent(new Event("input", { bubbles: true }));
	plan.dispatchEvent(new Event("change", { bubbles: true }));
	await expect.poll(() => valueIn("plan")).toBe("a");
	await settle();
}

describeTargets("form/form", () => {
	it("form/deterministic-dom renders the same on every target", interactive, async () => {
		for (const scenario of ["client", "server"]) {
			const view = await mountScenario(FormCase, scenario);
			expect(links()).toHaveLength(scenario === "server" ? 2 : 0);
			await view.expectParity(scenario);
			await view.unmount();
		}
	});

	it("has no axe violations at first and with errors", async () => {
		for (const scenario of ["client", "server"]) {
			const view = await mountScenario(FormCase, scenario);
			await settle();
			await expect.element(view.locator).toHaveNoAxeViolations();
			await view.unmount();
		}
	});

	it("form/before-script has the summary, its links and each error in the markup", async () => {
		await mountScenario(FormCase, "server");
		expect(links()).toEqual(["Enter your name", "Pick a delivery"]);
		expect(text(`${SUMMARY} li > span`)).toBe("This event is full");
		const targets = [...document.querySelectorAll<HTMLAnchorElement>(`${SUMMARY} a`)].map((link) =>
			document.querySelector(link.getAttribute("href")!),
		);
		expect(targets).toEqual([$("#name"), $("#delivery")]);
		expect(text("#name-error")).toBe("Enter your name");
		expect($("#form").getAttribute("action")).toBe("/invite");
		expect($("#form").getAttribute("method")).toBe("post");
	});

	it(
		"form/error-summary lists every error at the top once a submit fails",
		interactive,
		async () => {
			await mount(FormCase);
			expect(summary()).toBeNull();
			await send();
			await failed();
			expect(links()).toEqual([
				"Enter your name",
				"Enter an email address, like name@example.com",
				"Pick a delivery",
				"Pick a day",
				"Pick a plan",
			]);
			expect(text(`${SUMMARY} h2`)).toBe("There's a problem");
			expect(text(`${SUMMARY} [data-slot="type"]`)).toBe("Error:");
			expect(text("#sent")).toBe("0");
		},
	);

	it("form/error-summary takes focus as a page arrives with errors", interactive, async () => {
		await mountScenario(FormCase, "server");
		await failed();
	});

	it("form/error-summary leaves focus where people put it on arrival", interactive, async () => {
		const field = document.createElement("input");
		document.body.append(field);
		field.focus();
		await mountScenario(FormCase, "server");
		await settle();
		expect(document.activeElement).toBe(field);
		field.remove();
	});

	it("form/links-work reaches a field, both groups and a Select", interactive, async () => {
		await mount(FormCase);
		await send();
		await failed();
		const reached: Array<string> = [];
		for (const link of document.querySelectorAll<HTMLAnchorElement>(`${SUMMARY} a`)) {
			await userEvent.click(link);
			const active = document.activeElement as HTMLInputElement;
			const field = active.closest("fieldset") ?? active;
			reached.push(field.id);
		}
		expect(reached).toEqual(["name", "email", "delivery", "days", "plan"]);
	});

	it("form/links-work reaches the picked radio with the keyboard", interactive, async () => {
		await mountScenario(FormCase, "server");
		await failed();
		// Picked with no event, so its error stays.
		$('[name="delivery"][value="pickup"]').checked = true;
		await userEvent.keyboard("{Tab}{Tab}{Enter}");
		expect(document.activeElement).toBe($('[name="delivery"][value="pickup"]'));
	});

	it("form/focus-in-sight brings the label or the question into sight", interactive, async () => {
		await mountScenario(FormCase, "server");
		await failed();
		const inSight = (element: Element) => {
			const { top, bottom } = element.getBoundingClientRect();
			return top >= 0 && bottom <= window.innerHeight;
		};
		for (const [link, label] of [
			['a[href="#name"]', 'label[for="name"]'],
			['a[href="#delivery"]', "#delivery legend"],
		]) {
			$<HTMLElement>(`${SUMMARY} ${link}`).click();
			expect(inSight($(label!)), label).toBe(true);
			expect(inSight(document.activeElement!), label).toBe(true);
		}
	});

	it(
		"form/summary-on-submit never brings the summary back, or adds to it, as people leave a field",
		interactive,
		async () => {
			await mount(FormCase);
			await fill();
			await userEvent.fill($("#email"), "bad");
			await send();
			await failed();
			const bad = "Enter an email address, like name@example.com";
			expect(links()).toEqual([bad]);
			// Another field goes wrong while it shows.
			await userEvent.fill($("#name"), "");
			await userEvent.keyboard("{Tab}");
			await expect.poll(() => text("#name-error")).toBe("Enter your name");
			expect(links()).toEqual([bad]);
			// The one it listed is fixed, and goes wrong again.
			await userEvent.fill($("#email"), "ada@example.com");
			await expect.poll(summary).toBeNull();
			await userEvent.fill($("#email"), "bad");
			await userEvent.keyboard("{Tab}");
			await expect.poll(() => text("#email-error")).toBe(bad);
			expect(summary()).toBeNull();
			// A submit finds both.
			await send();
			await failed();
			expect(links()).toEqual(["Enter your name", bad]);
		},
	);

	it("form/moves-focus goes to the first wrong control with no summary", interactive, async () => {
		await mount(FormCase, { props: { summary: false } });
		await fill();
		await userEvent.fill($("#email"), "bad");
		await send();
		await expect.poll(() => document.activeElement?.id).toBe("email");
		expect(summary()).toBeNull();
		expect(status()).toBe("There's a problem");
		await userEvent.fill($("#email"), "ada@example.com");
		await expect.poll(status).toBe("");
		// Leaving a field wrong is no failed submit, so nothing says it.
		await userEvent.fill($("#name"), "");
		await userEvent.keyboard("{Tab}");
		await expect.poll(() => text("#name-error")).toBe("Enter your name");
		expect(status()).toBe("");
	});

	it(
		"form/form-error shows an error about the whole form with no summary",
		interactive,
		async () => {
			await mount(FormCase, { props: { summary: false } });
			await userEvent.click($("#full"));
			await expect.poll(() => text(`${SUMMARY} li > span`)).toBe("This event is full");
			expect(links()).toEqual([]);
			expect(status()).toBe("");
		},
	);

	it("form/one-voice brings a new alert at each failed submit", interactive, async () => {
		await mount(FormCase);
		await send();
		await failed();
		const first = alertIn();
		expect(first).not.toBeNull();
		expect(summary()!.getAttribute("role")).toBe("group");
		// Once people have read it, fixing things says nothing again.
		await userEvent.click($(`${SUMMARY} a`));
		await expect.poll(alertIn).toBeNull();
		expect(links()).toHaveLength(5);
		await send();
		await failed();
		expect(alertIn()).not.toBeNull();
		expect(alertIn()).not.toBe(first);
	});

	it("form/check-late asks once people leave a control they changed", interactive, async () => {
		await mount(FormCase);
		await userEvent.click($("#email"));
		await userEvent.keyboard("{Tab}");
		await settle();
		expect(checks()).toBe("");
		await userEvent.click($("#email"));
		await userEvent.keyboard("ada");
		await settle();
		expect(checks()).toBe("");
		expect(text("#email-error")).toBe("");
		await userEvent.keyboard("{Tab}");
		await expect.poll(() => text("#email-error")).toContain("Enter an email address");
		expect(checks()).toBe("email");
	});

	it("form/check-late asks once for a group, as people leave all of it", interactive, async () => {
		await mount(FormCase);
		await userEvent.click($('[name="days"][value="mon"]'));
		await userEvent.keyboard("{Tab} ");
		await settle();
		expect(checks()).toBe("");
		await userEvent.click($("#note"));
		await expect.poll(checks).toBe("days");
		await settle();
		expect(checks()).toBe("days");
	});

	it("form/clears-fixed asks at each change of a wrong control", interactive, async () => {
		await mount(FormCase);
		await send();
		await failed();
		expect(checks()).toBe("");
		await userEvent.click($("#email"));
		await userEvent.keyboard("a@");
		await expect.poll(() => text("#email-error")).toBe("");
		expect(links()).toHaveLength(4);
		const asked = checks();
		await userEvent.keyboard("{Tab}");
		await settle();
		expect(checks()).toBe(asked);
	});

	it("form/press-lands shows no error until the press is over", interactive, async () => {
		await mount(FormCase);
		await fill();
		await userEvent.fill($("#email"), "bad");
		// Leaving the group for the field owes its check, which lands a task and a render later.
		await expect.poll(checks).toContain("days");
		const before = checks();
		$("#toggle").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
		$("#toggle").focus();
		await settle();
		expect(checks()).toBe(before);
		$("#toggle").dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
		await expect.poll(checks).toBe(`${before} email`.trim());
		await expect.poll(() => text("#email-error")).toContain("Enter an email address");
		// A press on the button submits, and the submit finds it.
		await userEvent.fill($("#email"), "worse");
		await send();
		await failed();
		expect(text("#heard")).toBe("1");
	});

	it("form/one-submit drops a second press and Enter until the answer", interactive, async () => {
		await mount(FormCase);
		await fill("full");
		await userEvent.dblClick(button("Send"));
		$("#name").focus();
		await userEvent.keyboard("{Enter}");
		expect(text("#heard")).toBe("1");
		expect(text("#sent")).toBe("1");
		await failed();
		expect(text(`${SUMMARY} li > span`)).toBe("This event is full");
		expect(links()).toEqual(["This email address is taken"]);
		// And people can send again after a failure.
		await userEvent.fill($("#name"), "Ada");
		await send();
		await expect.poll(status).toBe("Invitation sent");
		expect(text("#sent")).toBe("2");
		expect(summary()).toBeNull();
	});

	it(
		"form/says-result says it in a message that was there from the start",
		interactive,
		async () => {
			await mount(FormCase);
			const message = $<HTMLElement>('#form > [data-slot="status"]');
			expect(message.getAttribute("role")).toBe("status");
			await fill();
			await send();
			await expect.poll(status).toBe("Invitation sent");
			expect($('#form > [data-slot="status"]')).toBe(message);
		},
	);

	it("form/server-errors shows, links and clears one as its own", interactive, async () => {
		await mount(FormCase);
		await fill("taken");
		await send();
		await failed();
		expect(links()).toEqual(["This email address is taken"]);
		expect(text("#email-error")).toBe("This email address is taken");
		await userEvent.click($(`${SUMMARY} a`));
		expect(document.activeElement?.id).toBe("email");
		await userEvent.keyboard("m");
		await expect.poll(summary).toBeNull();
		expect(text("#email-error")).toBe("");
	});

	for (const withSummary of [true, false]) {
		it(
			`form/server-errors keeps one that Enter brought, with the summary ${withSummary ? "on" : "off"}`,
			interactive,
			async () => {
				await mount(FormCase, { props: { summary: withSummary } });
				await fill("taken");
				await userEvent.click($("#email"));
				await userEvent.keyboard("m{Enter}");
				const asked = checks();
				await expect.poll(() => text("#email-error")).toBe("This email address is taken");
				await settle();
				expect(document.activeElement).toBe(withSummary ? summary() : $("#email"));
				expect(text("#email-error")).toBe("This email address is taken");
				if (!withSummary) {
					// Leaving it as it is asks for nothing either.
					await userEvent.keyboard("{Tab}");
					await settle();
					expect(status()).toBe("There's a problem");
				}
				expect(checks()).toBe(asked);
				expect(text("#email-error")).toBe("This email address is taken");
			},
		);

		it(
			`form/server-errors keeps one as people type while it's sent, with the summary ${withSummary ? "on" : "off"}`,
			interactive,
			async () => {
				const view = await mount(FormCase, { props: { summary: withSummary } });
				await fill("taken");
				await userEvent.click($("#email"));
				await userEvent.keyboard("m{Enter}");
				const asked = checks();
				await userEvent.keyboard("s");
				await expect.poll(() => text("#email-error")).toBe("This email address is taken");
				await settle();
				expect(checks()).toBe(asked);
				if (withSummary) {
					// `change` fired as the Form moved focus, and that isn't people who have read it.
					expect(document.activeElement).toBe(summary());
					expect(alertIn()).not.toBeNull();
				} else {
					// Their new value hasn't been sent, so leaving it asks for a check.
					expect(document.activeElement).toBe($("#email"));
					await userEvent.keyboard("{Tab}");
					if (view.target === "solid") {
						// The known gap below: the error brings a new control, which nobody has typed in.
						await settle();
						expect(checks()).toBe(asked);
					} else {
						await expect.poll(checks).toBe(`${asked} email`.trim());
					}
				}
			},
		);
	}

	it("form/server-errors keeps one when the app clears the value", interactive, async () => {
		await mount(FormCase, { props: { summary: false } });
		await fill("refused");
		await userEvent.click($("#password"));
		await userEvent.keyboard("wrong{Enter}");
		await expect.poll(() => text("#password-error")).toBe("That password doesn't match");
		expect($("#password").value).toBe("");
		await userEvent.keyboard("{Tab}");
		await settle();
		expect(checks()).not.toContain("password");
		expect(text("#password-error")).toBe("That password doesn't match");
	});

	it("form/keeps-values keeps every value after each kind of failure", interactive, async () => {
		const view = await mount(FormCase);
		await fill();
		await userEvent.fill($("#note"), "By noon");
		await userEvent.fill($("#email"), "bad");
		const element = $("#email");
		const values = (name: string, email: string) => ({
			name,
			email,
			delivery: "post",
			days: "mon",
			plan: "a",
			company: "Acme",
			state: `${name}|${email}|Acme`,
		});
		const held = () => ({
			...Object.fromEntries(
				["name", "email", "delivery", "days", "plan", "company"].map((key) => [key, valueIn(key)]),
			),
			state: text("#state"),
		});
		// A failed check.
		await send();
		await failed();
		expect(held()).toEqual(values("Ada", "bad"));
		// A server's error.
		await userEvent.fill($("#name"), "taken");
		await userEvent.fill($("#email"), "ada@example.com");
		await send();
		await expect.poll(() => text("#email-error")).toBe("This email address is taken");
		expect(held()).toEqual(values("taken", "ada@example.com"));
		// A request that fails.
		await userEvent.fill($("#name"), "offline");
		await userEvent.fill($("#email"), "ada@example.org");
		await send();
		await expect.poll(status).toBe("Check your connection, then send it again");
		expect(held()).toEqual(values("offline", "ada@example.org"));
		if (view.target === "solid") {
			// A known gap: Solid calls the Field's slot again when its error or hint changes, which renders
			// a new control, so text the page doesn't bind is lost. Unframework's Solid output would need
			// to keep the control. This fails once it does, so the gap can be closed.
			expect($("#note").value).toBe("");
			expect($("#email")).not.toBe(element);
		} else {
			expect($("#note").value).toBe("By noon");
			expect($("#email")).toBe(element);
		}
	});

	it(
		"form/gone-fields takes a field's error with it, and sends the rest",
		interactive,
		async () => {
			await mount(FormCase);
			await fill();
			await userEvent.fill($("#company"), "");
			await send();
			await failed();
			expect(links()).toEqual(["Enter your company"]);
			await userEvent.click($("#toggle"));
			await expect.poll(summary).toBeNull();
			expect(new FormData($<HTMLFormElement>("#form")).has("company")).toBe(false);
			await send();
			await expect.poll(status).toBe("Invitation sent");
			// It comes back with no error.
			await userEvent.click($("#toggle"));
			await expect.poll(() => $("#company")).not.toBeNull();
			expect(text("#company-error")).toBe("");
		},
	);

	it("form/gone-fields asks for no check of a field that's gone", interactive, async () => {
		await mount(FormCase);
		await userEvent.fill($("#company"), "Other");
		await userEvent.click($("#toggle"));
		await settle();
		expect(checks()).toBe("");
	});

	it("form/reset puts every value back, and clears the errors", interactive, async () => {
		const view = await mount(FormCase);
		await userEvent.fill($("#name"), "Ada");
		await userEvent.fill($("#company"), "Other");
		await userEvent.click($('[name="delivery"][value="post"]'));
		await userEvent.fill($("#note"), "By noon");
		await send();
		await failed();
		await userEvent.click(button("Reset"));
		await expect.poll(summary).toBeNull();
		expect(text("#email-error")).toBe("");
		await expect.poll(() => $('[name="delivery"][value="post"]').checked).toBe(false);
		await expect.poll(() => $("#note").value).toBe("");
		if (view.target === "solid") {
			// The same known gap as above: the errors brought new controls, whose first value is what
			// people had typed.
			await settle();
			expect(text("#state")).toBe("Ada||Other");
		} else {
			await expect.poll(() => text("#state")).toBe("||Acme");
			expect([$("#name").value, $("#company").value]).toEqual(["", "Acme"]);
		}
	});

	it("form/reset drops the check of the control people just left", interactive, async () => {
		const view = await mount(FormCase);
		/** Goes on from a field with an error to Reset, before the check of what's typed can run. */
		const ways: Array<[string, () => Promise<void>]> = [
			["mouse", async () => userEvent.click(button("Reset"))],
			[
				"keyboard",
				() => {
					button("Reset").focus();
					return userEvent.keyboard("{Enter}");
				},
			],
			// What `Enter` does, with no time at all in between.
			[
				"at once",
				async () => {
					button("Reset").focus();
					button("Reset").click();
				},
			],
			// A page's own shortcut, while they're still typing.
			[
				"typing",
				async () => {
					type("#email", "abc");
					$<HTMLFormElement>("#form").reset();
				},
			],
		];
		for (const [way, reset] of ways) {
			await userEvent.fill($("#email"), "a");
			await userEvent.tab();
			await expect.poll(() => text("#email-error"), { message: way }).not.toBe("");
			await userEvent.click($("#email"));
			await userEvent.keyboard("b");
			await settle();
			const before = checks();
			await reset();
			await settle();
			expect(text("#email-error"), way).toBe("");
			if (way !== "keyboard") {
				expect(checks(), way).toBe(before);
			}
			// On Solid, the error brought a new control, whose first value is what people had typed.
			if (view.target !== "solid") {
				expect($("#email").value, way).toBe("");
			}
		}
	});

	it("form/reset starts over in the control people are still in", interactive, async () => {
		await mount(FormCase);
		const reset = () => $<HTMLFormElement>("#form").reset();
		await userEvent.fill($("#name"), "Ada");
		await userEvent.tab();
		await expect.poll(checks).toBe("name");
		await userEvent.click($("#name"));
		reset();
		await settle();
		await userEvent.tab();
		await settle();
		expect(checks()).toBe("name");
		// What they type next is checked once they leave it, as soon as the control has its first value
		// back, in the second task.
		await userEvent.click($("#company"));
		reset();
		await settle(0);
		await settle(0);
		type("#company", "Other");
		await settle();
		await userEvent.tab();
		await expect.poll(checks).toBe("name company");
		await userEvent.click($("#email"));
		await userEvent.keyboard("a");
		reset();
		await settle();
		await userEvent.keyboard("b");
		await userEvent.tab();
		await expect.poll(checks).toBe("name company email");
	});

	it("form/reset asks for no check of what the page fills in then", interactive, async () => {
		await mount(FormCase);
		const fillIn = async () => {
			// Once the control has its first value back, or that would win.
			await settle(0);
			await settle(0);
			$("#note").value = "By noon";
		};
		$("#form").addEventListener("reset", () => void fillIn());
		await userEvent.click($("#note"));
		$<HTMLFormElement>("#form").reset();
		await settle();
		expect($("#note").value).toBe("By noon");
		await userEvent.tab();
		await settle();
		expect(checks()).toBe("");
	});

	it("form/reset keeps the check when the page cancels it", interactive, async () => {
		await mount(FormCase);
		$("#form").addEventListener("reset", (event) => event.preventDefault());
		await userEvent.fill($("#email"), "a");
		button("Reset").focus();
		button("Reset").click();
		await expect.poll(checks).toBe("email");
		await expect.poll(() => text("#email-error")).not.toBe("");
	});

	it("form/target-size makes each link 24px tall, and a button keeps its width", async () => {
		await mountScenario(FormCase, "server");
		for (const link of document.querySelectorAll(`${SUMMARY} a`)) {
			expect(link.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
		}
		expect(button("Send").getBoundingClientRect().width).toBeLessThan(
			$("#form").getBoundingClientRect().width / 2,
		);
	});
});
