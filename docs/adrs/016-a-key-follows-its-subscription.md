# ADR-016: A Pro key follows its subscription, and keeps what was paid for

Date: 2027-01-01 · Status: Accepted
Deciders: Project owner
Supersedes: [ADR-015](./015-pro-is-built-on-the-free-families.md) **in part**: in Decision 5, which answers are kept and for what, and in Decision 7, how the year is counted, only · Superseded by: none

## Context

ADR-015 counted a key's year of updates from the day Polar made the key. That fits a license someone buys once. Inkline Pro is sold as a subscription that renews each year, and there the count goes wrong twice:

- **A renewal changed nothing.** Polar keeps the same key when a subscription renews, so someone in their second paid year was refused that year's versions.
- **A cancellation took everything.** Polar revokes the key when its subscription ends, and then answers 404 for it, as for a mistyped one. So the endpoint refused the versions someone had paid for.

Polar can't look a revoked key up by its text. It can by the key's id, and the key then names its customer, whose orders say what was paid.

The owner ruled on 2027-01-01 that the yearly subscription stays, and that a key keeps the versions of the years it paid for.

## Decision

1. **While its subscription runs, a key gets every version.** Polar calls the key good in the trial and in each paid year, and the endpoint counts nothing for it.
2. **After its subscription ends, a key gets every version uploaded by the end of its last paid year,** with no end date. For a later version, the endpoint still answers 403 with the day the updates ended and the newest version the key covers.
3. **The endpoint remembers the id of each good key,** in its private bucket, under the key's SHA-256. When Polar refuses a key it remembers, it asks Polar for that key and for its customer's orders.
4. **A paid year starts with an order that started or renewed the subscription.** An order that's refunded in full doesn't count, and neither does a trial or an added seat. The newest order that counts, plus a year, is when the updates end.
5. **A key gets a 401 when it has no paid year left,** and when it was disabled, replaced or never used while it was good. It gets one too when its seat was taken away from a subscription that still runs.
6. **Only a good key's answer is kept for an hour.** One with an end date isn't kept, so a late payment counts at the next try.
7. **The requests name no version of Polar's API.** Polar removes a version about six months after the next one, and then answers 404, which the endpoint reads as a bad key.

Three other ways lost:

- **Ending all access with the subscription** needs the least code, and takes away versions people paid for.
- **Webhooks from Polar** would also recognize a key that was never used. They'd add a public route, a secret and a second copy of who paid.
- **Reading through every revoked key at Polar** needs no stored id, and each typo would cost many requests.

## Consequences

### Good

- A renewal works with nothing to do, and so does a late payment.
- Someone who cancels keeps what they paid for, with the same key.
- A mistyped key still costs one request to Polar.
- `inkline` needs no change, since a refusal keeps its fields.

### Bad

- **A key that was never used while it was good isn't recognized later.** Its holder gets a 401, and the owner has to grant them a key by hand.
- The endpoint now keeps a hash and an id for each key, with no end date. Before, it kept nothing past an hour.
- The endpoint follows Polar's newest API version, which changes each quarter. A change to a field it reads gives a 503 until someone fixes it.
- An ended key costs three requests to Polar or more each time it's used, and has no kept answer to cover an outage.
- A key whose seat was taken away works again once the whole subscription ends, for the versions the company paid for.
- The token can now read orders too, so a leaked one shows more.

## Revisit when

- People with a key they never used ask for their versions often enough to be work. Then webhooks are worth their cost.
- A new version of Polar's API breaks the endpoint.
- Polar can look up a revoked key by its text. Then the endpoint has no id to keep.
