<p align="center">
    <a href="https://inkline.io/">
        <picture>
            <source media="(prefers-color-scheme: dark)" srcset="./.github/assets/logo-white.svg">
            <img src="./.github/assets/logo-black.svg" alt="Inkline" width=68 height=72>
        </picture>
    </a>
</p>

<h1 align="center">Inkline</h1>

<p align="center">
    Inkline is the UI library for seven frameworks: accessible components with one API in React, Vue, Svelte, Solid, Angular, Qwik and Astro, each a native package for its framework, all themed from one Styleframe config.<br/><br/> Inkline is part of <a href="https://uxfront.com">UXFront</a>, written and maintained by <a href="https://github.com/alexgrozav">@alexgrozav</a>.
    <br/>
    <br/>
    <br/>
    <a href="https://inkline.io">
        <img src="./apps/docs/public/share.png" width="1009" alt="Inkline - One UI library for seven frameworks" />
    </a>
    <br/>
    <br/>
    <br/>
    <a href="https://inkline.io">Homepage</a>
    ·
    <a href="https://inkline.io/docs/">Documentation</a>
    ·
    <a href="https://preview.inkline.io">Preview</a>
    ·
    <a href="./.github/CONTRIBUTING.md">Contributing</a>
    ·
    <a href="https://github.com/uxfront-com/inkline/issues">Issue Tracker</a>
</p>

<br/>

<p align="center">
    <a href="https://inkline.io">
        <img src="https://img.shields.io/website?url=https%3A%2F%2Finkline.io&label=inkline.io" alt="Website">
    </a>
    <a href="https://github.com/uxfront-com/inkline/commits/main">
        <img src="https://img.shields.io/github/last-commit/uxfront-com/inkline" alt="Last commit">
    </a>
    <a href="./LICENSE">
        <img src="https://img.shields.io/github/license/uxfront-com/inkline" alt="MIT License">
    </a>
</p>

<br/>
<br/>

## Table of contents

- [How it works](#how-it-works)
- [Packages](#packages)
- [Status](#status)
- [Part of UXFront](#part-of-uxfront)
- [Bugs and feature requests](#bugs-and-feature-requests)
- [Contributing](#contributing)
- [Creator](#creator)
- [Copyright](#copyright)

## How it works

Each component is written once, in `ui/components`, and compiled to every framework. You install
the package for yours and get a real component in that framework's own format, not a wrapper
around someone else's.

- **Source**: one `.uf.tsx` file is the source of truth for a component in all seven frameworks.
  Fix a bug once, and every framework gets the fix on the next build.
- **Compiler**: [Unframework](https://unframework.dev) writes each component the way its framework
  expects: hooks in React, refs in Vue, runes in Svelte, signals in Solid.
- **Styles**: a [Styleframe](https://styleframe.dev) recipe gives each component its look. The
  recipes live in `@inkline/theme`, so you theme every framework from one config.
- **Standard**: each component follows its [Open Components](https://opencomponents.dev) guideline,
  so it has the same props, events, slots, keyboard support and accessibility wherever you use it.

## Packages

Install the package for your framework. Each one ships styled components and, under `/headless`,
the same components with behaviour and accessibility but no styles.

| Package                            | For                                               |
| ---------------------------------- | ------------------------------------------------- |
| [`@inkline/react`](./ui/react)     | React 19.2 and later                              |
| [`@inkline/vue`](./ui/vue)         | Vue 3                                             |
| [`@inkline/svelte`](./ui/svelte)   | Svelte 5                                          |
| [`@inkline/solid`](./ui/solid)     | Solid                                             |
| [`@inkline/angular`](./ui/angular) | Angular 22                                        |
| [`@inkline/qwik`](./ui/qwik)       | Qwik 2 (release candidate)                        |
| [`@inkline/astro`](./ui/astro)     | Astro 7                                           |
| [`@inkline/theme`](./ui/theme)     | The Styleframe recipes, to restyle the components |

The components so far are Badge, Button, Checkbox, Field Group, Hamburger Menu, Input, Radio and
Switch. You can try each one on all seven frameworks in the [preview](https://preview.inkline.io).

## Status

Inkline is being rebuilt on Unframework, and its first release is on its way to npm. Until then,
the packages above hold a `0.0.0` placeholder. The `@inkline/inkline` package on npm is the
Vue-only Inkline 4, from before the rebuild. Watch this repository to hear about
each release, and read the [documentation](https://inkline.io/docs/) as it grows.

## Part of UXFront

Inkline is one of the [UXFront](https://uxfront.com) projects, which share one foundation:

- [Open Components](https://opencomponents.dev): the standard for perfect UI components.
- [Unframework](https://unframework.dev): the compiler that speaks seven UI frameworks.
- [Styleframe](https://styleframe.dev): the styling engine.

The [UXFront vision](https://github.com/uxfront-com/.github/blob/main/VISION.md) says how the
projects fit together and which one owns what.

## Bugs and feature requests

Found a bug, or have an idea for a component? Please first search for existing and closed issues.
If your problem or idea is not addressed yet,
[please open a new issue](https://github.com/uxfront-com/inkline/issues/new/choose).

## Contributing

Please read through our [contributing guide](./docs/contributing.md). There you can find how the
monorepo is laid out, how to add or change a component and how releases work. If you're an agent,
start with [`AGENTS.md`](./AGENTS.md). Run `pnpm run ready` before you open a pull request, since
it's the same build, check and test gate as CI. Everyone taking part in the project agrees to
follow our [Code of Conduct](./.github/CODE_OF_CONDUCT.md).

Thanks goes to these [wonderful people](https://github.com/uxfront-com/inkline/graphs/contributors)!

## Creator

### **Alex Grozav**

- <https://github.com/alexgrozav>
- <https://uxfront.com>

If you use Inkline in your daily work and feel that it has made your life easier, please consider
sponsoring me on [GitHub Sponsors](https://github.com/sponsors/alexgrozav). 💖

## Copyright

Copyright © 2026 [UXFront](https://uxfront.com). Inkline is released under the [MIT License](./LICENSE).
