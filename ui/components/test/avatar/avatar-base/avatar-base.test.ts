import { describeTargets, it, mount } from "@unframework.dev/testing";
import { expect } from "vitest";

import IAvatarBase from "../../../src/components/avatar/headless/IAvatarBase.uf.tsx";

describeTargets("avatar/avatar-base", () => {
	it("renders the same on every target, with no class or look of its own", async () => {
		const named = await mount(IAvatarBase, {
			props: { alt: "Ada Lovelace", initials: "AL", status: "offline" },
		});
		await named.expectParity("named");
		const root = named.container.querySelector<HTMLElement>('[role="img"]')!;
		expect(root.getAttribute("class")).toBeNull();
		expect(root.hasAttribute("data-size")).toBe(false);
		await named.unmount();

		const empty = await mount(IAvatarBase, { props: {} });
		await empty.expectParity("empty");
		expect(
			empty.container.querySelector('[aria-hidden="true"] > [data-slot="icon"]'),
		).not.toBeNull();
	});
});
