/**
 * Says whether a newer push to `main` has already deployed, so an older one never overwrites it. Runs
 * of `ci.yml` on `main` overlap, and an older run's build can finish last. Both deploy jobs run this
 * right before they deploy, with their own name:
 *
 *     node ui/components/scripts/newer-deploy.ts "Deploy Previews" >> "$GITHUB_OUTPUT"
 *
 * It prints `newer=true` or `newer=false`. A deploy that failed counts too, since it can have
 * replaced some of the sites. The job's concurrency group lets one deploy run at a time, so the
 * answer still holds when the deploy starts.
 */
import { resolve } from "node:path";

const WORKFLOW = "ci.yml";
const DEPLOY_STEP = "Deploy";

interface Run {
	id: number;
	run_number: number;
	event: string;
}

interface Job {
	name: string;
	steps?: Array<{ name: string; conclusion: string | null }>;
}

async function read<Body>(path: string): Promise<Body> {
	const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
	const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/actions/${path}`;
	const response = await fetch(url, { headers: { Authorization: `Bearer ${GITHUB_TOKEN}` } });
	if (!response.ok) {
		throw new Error(`${url} answered ${response.status}`);
	}
	return (await response.json()) as Body;
}

/** Whether a run on `main` after the run `runNumber` got as far as deploying in the job `jobName`. */
async function hasNewerDeploy(jobName: string, runNumber: number): Promise<boolean> {
	const { workflow_runs: runs } = await read<{ workflow_runs: Array<Run> }>(
		`workflows/${WORKFLOW}/runs?branch=main&per_page=100`,
	);
	// A pull request from a fork's own `main` is listed under `main` too.
	const newer = runs.filter((run) => run.run_number > runNumber && run.event !== "pull_request");
	for (const { id } of newer) {
		// Every attempt, since a run whose failed jobs ran again has more than one.
		const { jobs } = await read<{ jobs: Array<Job> }>(`runs/${id}/jobs?filter=all&per_page=100`);
		const deployed = jobs
			.filter(({ name }) => name === jobName)
			.flatMap(({ steps = [] }) => steps)
			.some(
				({ name, conclusion }) =>
					name === DEPLOY_STEP && (conclusion === "success" || conclusion === "failure"),
			);
		if (deployed) {
			return true;
		}
	}
	return false;
}

if (process.argv[1] && resolve(process.argv[1]) === import.meta.filename) {
	const jobName = process.argv[2];
	const runNumber = Number(process.env.GITHUB_RUN_NUMBER);
	if (!jobName || !runNumber) {
		throw new Error("Pass the deploy job's name, and set GITHUB_RUN_NUMBER");
	}
	console.log(`newer=${await hasNewerDeploy(jobName, runNumber)}`);
}
