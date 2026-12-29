# @inkline-pro/endpoint

The endpoint serves the copied files of Inkline Pro's components to people with a license key. It's a Cloudflare Worker at `https://pro.inkline.io`, and `inkline add` and the `shadcn` CLI both send it the key in the same header. [Polar](https://polar.sh) issues the keys, and the endpoint asks Polar about each one.

## Install

You need Node 24 and pnpm. The endpoint is a package of Inkline's workspace, so one install at the repository's root covers it. Run every command on this page from there:

```bash
pnpm install --frozen-lockfile
```

## Usage

To run the endpoint on your machine, it needs a Polar to ask. Use Polar's sandbox, and put its settings in `pro/endpoint/.dev.vars`, which Git ignores:

```bash
POLAR_URL="https://sandbox-api.polar.sh"
POLAR_TOKEN="<an organization token of the sandbox>"
POLAR_ORGANIZATION_ID="<the sandbox organization's id>"
POLAR_BENEFIT_IDS="<the id of the license key benefit>"
```

Then start it, with a local bucket. It runs until you stop it:

```bash
pnpm --filter @inkline-pro/endpoint dev
```

In another terminal, build the items, upload them to the local bucket and read one with a key from the sandbox:

```bash
pnpm --filter @inkline-pro/components build
pnpm --filter @inkline-pro/endpoint release:upload
curl -i http://localhost:8787/r/react/data-table.json -H "Authorization: Bearer <key>"
```

`pnpm --filter @inkline-pro/endpoint test` runs the tests. They start the Worker on Cloudflare's local runtime, with a new bucket each time and a stand-in for Polar, so they never touch your bucket and they never call Polar.

## Routes

The endpoint has one route. It needs a key, sent as `Authorization: Bearer <key>`:

| Path                                           | Serves                                              |
| ---------------------------------------------- | --------------------------------------------------- |
| `/r/<framework>/<name>.json`                   | The item's newest version that the key covers       |
| `/r/<framework>/<name>.json?version=<version>` | The item, as it was for that version of the package |

The version is the one of `@inkline-pro/<framework>`. `inkline add` asks for the version your project has, so the look it copies matches the behavior in the package beside it. The `shadcn` CLI asks for none, so it gets the newest one.

A refusal is JSON with `error` and `message`. It says what's wrong and what to do next, and it carries nothing of the item:

| Status | When                                                               | It also carries          |
| ------ | ------------------------------------------------------------------ | ------------------------ |
| 401    | There's no key, or Polar doesn't know it as a good one             |                          |
| 403    | The key is good, and its year of updates ended before that version | `updatesUntil`, `newest` |
| 404    | No version has an item of this name, with or without a key         |                          |
| 405    | The request isn't a `GET` or a `HEAD`                              |                          |
| 409    | The item exists, and not for the version you asked for             | `newest`                 |
| 503    | Polar or the bucket can't be reached                               |                          |

- **A 401 for a key can't say why.** Polar gives one answer for a mistyped, a revoked and an expired key, so the message names all three.
- **`updatesUntil` is a date, like `2027-12-29`,** and `newest` is the newest version the key covers that has the item. `inkline` writes its own message from them.
- **A 403 has no `newest` when the item came out after the key's year.** The key covers no version of that item, so the message says to renew the license.
- **A 409 means the version was never uploaded,** or it's older than the item. `newest` is then the newest version the key covers that has the item.
- **A 503 never calls a key wrong.** When Polar doesn't answer in 5 seconds, or answers with anything but a 200 or a 404, the message says that keys can't be checked right now.

## Keys

Polar issues the keys, and the endpoint keeps none. It calls `POST /v1/license-keys/validate` for a key, and takes the key only when its benefit is one of `POLAR_BENEFIT_IDS`, so a key for another UXFront product opens nothing here.

- **A good answer is kept for one hour,** in the Worker's cache, under the key's SHA-256 and never the key. A trial key's answer is kept until the key expires, when that's sooner. A refusal isn't kept, so a new key works at once.
- **A revoked key works for up to one hour.** That's the price of the cache, and the same cache means that someone with a recent answer doesn't notice a short outage at Polar.
- **A renewal is one more benefit.** Add its id to `POLAR_BENEFIT_IDS`, with a comma between the ids.

The route knows keys only through `KeySource`, in [`src/keys.ts`](./src/keys.ts). [`src/polar-keys.ts`](./src/polar-keys.ts) asks Polar, and [`src/cached-keys.ts`](./src/cached-keys.ts) keeps the answers of any source.

## What a key gets after its year

A key covers every version uploaded in the year after Polar made it, and every version from before. It keeps them for good, so the paid key has no end date in Polar, and the endpoint counts the year from the `created_at` date in Polar's answer.

| Someone asks for                        | With a key in its year | With a key whose year has ended                                 |
| --------------------------------------- | ---------------------- | --------------------------------------------------------------- |
| No version                              | The newest one         | The newest one from their year                                  |
| A version from their year, or before it | That one               | That one                                                        |
| A later version                         | Doesn't happen         | A 403 with the day their updates ended and the newest they have |
| An item that came out after their year  | Doesn't happen         | A 403 with the day their updates ended, and no version          |

"Newest" goes by the version's number and not by its upload date, so a fix to an old line that's uploaded after a new major version doesn't become the newest.

## Upload a release

`release:upload` writes the built items of each framework to the local bucket, and to the live one with `--live`. Build them first, from the branch of the release:

```bash
pnpm --filter @inkline-pro/components build
pnpm --filter @inkline-pro/endpoint release:upload --live
```

Each framework's items go under the version in `pro/<framework>/package.json`, since the seven packages can differ:

```
r/<framework>/<version>/<name>.json    each item
r/<framework>/releases.json            each version, its upload date and its items
```

The command reads and checks every item of every framework before it writes the first file, and it writes the items first and the lists last, so no list names a file that isn't there.

- **An uploaded version never changes.** When the same files are there, the command leaves them and says so, so you can run an upload that stopped halfway again. When a file differs, it stops and writes nothing. Release a new version instead.
- **The upload date decides who gets a version.** So upload a release before you merge its release pull request. The package then never comes out before its item, and no key loses a version to a late upload.

## Deploy it the first time

Only Alex deploys. You need a Cloudflare account that has the `inkline.io` domain, with R2 turned on, and the Polar products set up:

1. Sign in, and check that it's the right account:

   ```bash
   pnpm --filter @inkline-pro/endpoint exec wrangler login
   pnpm --filter @inkline-pro/endpoint exec wrangler whoami
   ```

2. Create the bucket. Give it no public address, neither an `r2.dev` one nor a domain, since anyone could then read the files with no key:

   ```bash
   pnpm --filter @inkline-pro/endpoint exec wrangler r2 bucket create inkline-pro --update-config=false
   ```

3. Give the Worker its three settings for Polar. Each command asks for the value, and creates the Worker when it isn't there yet. The token is an organization token with the `license_keys:write` scope. The benefits are the license key benefits of the paid product and the trial, with a comma between their ids:

   ```bash
   pnpm --filter @inkline-pro/endpoint exec wrangler secret put POLAR_TOKEN
   pnpm --filter @inkline-pro/endpoint exec wrangler secret put POLAR_ORGANIZATION_ID
   pnpm --filter @inkline-pro/endpoint exec wrangler secret put POLAR_BENEFIT_IDS
   ```

4. Deploy the Worker. This also connects `pro.inkline.io` to it, so that name can't have a DNS record yet. The deploy stops when one of the three settings is missing:

   ```bash
   pnpm --filter @inkline-pro/endpoint exec wrangler deploy
   ```

5. Check that it answers 404 for an item, since the bucket is empty, and 405 for a write:

   ```bash
   curl -i https://pro.inkline.io/r/react/data-table.json
   curl -i -X PUT https://pro.inkline.io/r/react/data-table.json
   ```

6. After you [upload a release](#upload-a-release), check that it answers 200 with a key of yours and 401 without it:

   ```bash
   curl -i https://pro.inkline.io/r/react/data-table.json -H "Authorization: Bearer <key>"
   curl -i https://pro.inkline.io/r/react/data-table.json
   ```

The three settings are secrets, so a later deploy keeps them and none of them is in the repository, and Polar's address is the one setting in [`wrangler.json`](./wrangler.json). For a later change to the Worker, run step 4 again.

In Polar, give the paid key no expiry, since the endpoint counts the year. Leave the limit on activations off, or Polar answers 404 for a good key. When you refund someone, leave the option to revoke their benefits on, or the key keeps working.

## What it logs

The Worker logs one line when Polar or the bucket fails. That line holds neither the key nor the address. Cloudflare's own log of each request is off, in `wrangler.json`. Keep it off, since that log holds the request's headers.
