import { match, ok, strictEqual } from "node:assert";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";
import { test } from "node:test";

import { parse } from "yaml";

import { ROOT } from "./recipes.ts";

const JOB = "Deploy Previews";

/** The jobs in `ci.yml` that run the script. */
const DEPLOY_JOBS = ["deploy-previews", "deploy-website"] as const;
type DeployJob = (typeof DEPLOY_JOBS)[number];

interface FakeRun {
	number: number;
	event?: string;
	/** Each attempt's jobs: the job's name and how its Deploy step ended. */
	jobs?: Array<[name: string, conclusion: string | null]>;
}

/** Runs the script for run 10 against a stand-in for GitHub's API that has these runs. */
async function run(runs: Array<FakeRun>, status = 200) {
	const server = createServer((request, response) => {
		const id = /\/repos\/o\/r\/actions\/runs\/(\d+)\/jobs\?filter=all/.exec(request.url ?? "")?.[1];
		const body = id
			? {
					jobs: runs
						.find(({ number }) => number === Number(id))
						?.jobs?.map(([name, conclusion]) => ({
							name,
							steps: [
								{ name: "Checkout", conclusion: "success" },
								{ name: "Deploy", conclusion },
							],
						})),
				}
			: {
					workflow_runs: runs.map(({ number, event = "push" }) => ({
						id: number,
						run_number: number,
						event,
					})),
				};
		response.writeHead(status);
		response.end(JSON.stringify(body));
	});
	await new Promise<void>((listening) => {
		server.listen(0, "127.0.0.1", listening);
	});
	try {
		const { port } = server.address() as AddressInfo;
		return await new Promise<{ status: unknown; stdout: string; stderr: string }>((exit) => {
			execFile(
				process.execPath,
				[join(ROOT, "scripts/newer-deploy.ts"), JOB],
				{
					env: {
						...process.env,
						GITHUB_API_URL: `http://127.0.0.1:${port}`,
						GITHUB_REPOSITORY: "o/r",
						GITHUB_RUN_NUMBER: "10",
						GITHUB_TOKEN: "token",
					},
				},
				(error, stdout, stderr) => {
					exit({ status: error ? error.code : 0, stdout, stderr });
				},
			);
		});
	} finally {
		server.close();
	}
}

async function newer(runs: Array<FakeRun>): Promise<string> {
	return (await run(runs)).stdout.trim();
}

await test("finds a newer run that deployed", async () => {
	strictEqual(await newer([{ number: 11, jobs: [[JOB, "success"]] }]), "newer=true");
});

await test("counts a newer deploy that failed, whichever attempt it was", async () => {
	const jobs: FakeRun["jobs"] = [
		[JOB, null],
		[JOB, "failure"],
	];
	strictEqual(await newer([{ number: 11, jobs }]), "newer=true");
});

await test("passes over a newer run that hasn't deployed", async () => {
	const jobs: FakeRun["jobs"] = [
		[JOB, "skipped"],
		[JOB, null],
	];
	strictEqual(await newer([{ number: 11, jobs }]), "newer=false");
});

await test("passes over another job's deploy", async () => {
	strictEqual(await newer([{ number: 11, jobs: [["Deploy Website", "success"]] }]), "newer=false");
});

await test("passes over older runs, and its own", async () => {
	const jobs: FakeRun["jobs"] = [[JOB, "success"]];
	strictEqual(
		await newer([
			{ number: 10, jobs },
			{ number: 9, jobs },
		]),
		"newer=false",
	);
});

await test("passes over a pull request from a fork's main", async () => {
	const jobs: FakeRun["jobs"] = [[JOB, "success"]];
	strictEqual(await newer([{ number: 11, event: "pull_request", jobs }]), "newer=false");
});

await test("fails when GitHub doesn't answer, so nothing deploys", async () => {
	const { status, stdout, stderr } = await run([], 500);
	strictEqual(status, 1);
	strictEqual(stdout, "");
	match(stderr, /answered 500/);
});

await test("ci.yml asks with each deploy job's own name, and names the step it looks for", () => {
	const { jobs } = parse(readFileSync(join(ROOT, "../../.github/workflows/ci.yml"), "utf8")) as {
		jobs: Record<DeployJob, { name: string; steps: Array<{ name: string; run?: string }> }>;
	};
	for (const { name, steps } of DEPLOY_JOBS.map((id) => jobs[id])) {
		ok(steps.some(({ run }) => run?.includes(`newer-deploy.ts "${name}"`)));
		ok(steps.some((step) => step.name === "Deploy"));
	}
});
