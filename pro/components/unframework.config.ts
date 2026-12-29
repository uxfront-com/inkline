import { resolve } from "node:path";

import { unframeworkConfig } from "@inkline/shared/config/unframework";
import type { UnframeworkConfig } from "@uxfront/unframework/config";

const FREE = resolve(import.meta.dirname, "../../ui/components");

export default unframeworkConfig(import.meta.dirname, FREE) satisfies UnframeworkConfig;
