# inkline

`inkline` copies [Inkline](https://inkline.io)'s styled components into your project as code, so you can change how they look, and shows you what changed in them after an update.

You run the same command in React, Vue, Svelte, Solid, Angular, Qwik and Astro. It reads the files from the `@inkline/<framework>` package in your project, so what you copy always matches the version you have, and it works offline. The components of Inkline Pro come from `pro.inkline.io`, with your license key.

## Install

There's nothing to install: `npx` runs it. You need Node 22 or later, and a project that has the Inkline package for its framework, the recipes and Styleframe. In a Vue project, the first two are:

```bash
npm install @inkline/vue @inkline/theme
```

Then set up Styleframe. The [installation guide](https://inkline.io/docs/vue/getting-started/installation#set-up-styleframe) has the steps for each framework.

## Usage

Add the Button from any folder of your project:

```bash
npx inkline add button
```

The styled Button, its recipe file and the Spinner it shows land in `src/inkline/`. From there they're your code. Their behavior and accessibility stay in `@inkline/<framework>`, so an update still reaches you.

When your project lacks a package the files need, like `@styleframe/runtime`, the command prints the line that installs it, for npm, pnpm, Yarn or Bun. It never runs your package manager, and the component won't build until you run that line.

After you update Inkline, see what changed:

```bash
npx inkline diff button
```

Lines with a `-` are yours, and lines with a `+` are the package's. The command keeps no record of what it copied, so it can't tell a change of yours from an older release's line.

## Inkline Pro

Inkline Pro is a paid set of components built on the free ones, like the Data Table. Copying one needs a license key. Put your key in the `INKLINE_PRO_KEY` environment variable, then add one like any other:

```bash
npx inkline add data-table
```

The command never prints your key or writes it to a file. It asks `pro.inkline.io` only for a component your Inkline package doesn't have, and sends the key nowhere else.

A Pro component's behavior is in `@inkline-pro/<framework>`, a package on npm that installs without a key. When your project lacks it, the command prints the line that installs it, as for any other package.

With that package installed, `inkline add` copies the files of the same version. Without it, you get the newest version your key covers. A key covers every version while its subscription runs. When the subscription ends, a key you've used before keeps working for every version that was out by the end of its last paid year. When your installed version came out later, or Inkline Pro has no files for it, the command copies nothing and prints the line that installs the newest version your key covers. When the component itself came out after your last paid year, the command says so, since your key covers no version of it.

`inkline diff data-table` compares your copy with the same files, so it needs the key too.

## Files you already have

`inkline add` never replaces a file that differs from the package's. It leaves yours as it is, says so and exits with 2. Pass `--overwrite` to take the package's files:

```bash
npx inkline add button --overwrite
```

That replaces every file of the component that differs, your changes included, so commit them first. A file that's identical is skipped. Line endings don't count as a difference.

Components share `src/inkline/recipes.ts`, the types of every recipe's options. It can change with an update, so adding a new component can stop on your older copy. `--overwrite` takes the new one.

## API reference

### Commands

| Command                        | What it does                                                                                   |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| `inkline add <component...>`   | Copies each component's files into your project                                                |
| `inkline diff <component...>`  | Prints the lines that differ from the installed package or Inkline Pro, and the files you lack |
| `inkline --help`, `inkline -h` | Prints the commands, the options and the exit codes                                            |

A component goes by its name in kebab-case, like `checkbox-group`. A name that neither the package nor Inkline Pro has prints the package's own, and nothing is written.

### Options

| Option               | Description                                                                                                    |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `--path <dir>`       | Puts the files in this folder, from the folder you're in, instead of `src/inkline/`. Pass it to `diff` as well |
| `--framework <name>` | Picks a package, like `vue`, when your `package.json` lists several                                            |
| `--overwrite`        | Replaces the files that differ. Only for `add`                                                                 |

Your project is the folder of the nearest `package.json`, and the command refuses to write outside it. In a monorepo with a single `package.json` at its root, `--path` says which app the files go to.

### Environment variables

| Variable          | Description                                         |
| ----------------- | --------------------------------------------------- |
| `INKLINE_PRO_KEY` | Your license key, for the components of Inkline Pro |

### Exit codes

The command never asks a question, so a script, a CI job or an agent can run it and read the exit code:

| Code | `inkline add`                                   | `inkline diff`               |
| ---- | ----------------------------------------------- | ---------------------------- |
| 0    | Every file is written, or was already identical | Every file is identical      |
| 1    | It can't run, or a write failed                 | It can't run                 |
| 2    | It left at least one file alone                 | A file differs or is missing |

A missing package alone doesn't change the exit code.

## Coming from inkline 2

Version 2 of this package is the command for the Vue-only Inkline, and version 3 replaces it. `inkline init` and `inkline generate` are gone, so run them with version 2:

```bash
npx inkline@2 init
```
