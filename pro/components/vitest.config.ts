import { defineTestConfig } from "@unframework.dev/testing/config";
import { mergeConfig } from "vitest/config";

import { CaseSequencer } from "../../ui/components/scripts/case-shards.ts";

// One case per directory under `test/`, each with its spec and the component it mounts.
const cases = await defineTestConfig({ include: ["test/**/*.test.ts"] });

export default mergeConfig(cases, { test: { sequence: { sequencer: CaseSequencer } } });
