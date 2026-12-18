# usage-limit-band

<img src="assets/banner.jpg" alt="Usage Limit Band" width="770">

**See how full your context is, and how close you are to your 5 hour and weekly limits, without typing a command.**

*Claude Code mod (plugin)*

`usage-limit-band` is a small Claude Code mod that keeps one line above the prompt box: context, 5 hour limit and weekly limit, each with a bar, a percentage and the time until it resets.

![The band: context, 5 hour and weekly usage with bars and countdowns](images/band.png)

A screenshot of the band above the prompt box in the Claude desktop app, with a sample 5 hour value.

**Needs:** Claude Code with mod support. A subscription plan for the two limit gauges; without reported limits the band shows context only.

![License: MIT](https://img.shields.io/badge/license-MIT-green) ![Claude Code mod](https://img.shields.io/badge/Claude%20Code-mod-6b5b95) ![Version](https://img.shields.io/badge/version-1.0.0-blue)

## Install and try it

In a terminal session, at the prompt:

```
/plugin install usage-limit-band --marketplace jenny-gecglr/usage-limit-band
```

Answer `y` to add the marketplace, then choose a scope. From a shell:

```
claude plugin install usage-limit-band --marketplace jenny-gecglr/usage-limit-band
```

In the Claude desktop app, where `/plugin` does not run: click **+** next to the prompt box, then **Plugins**, add the marketplace `jenny-gecglr/usage-limit-band`, then add the plugin. A mod installed from a terminal at the user scope also loads in local desktop sessions.

To remove it:

```
claude plugin uninstall usage-limit-band@usage-limit-band
```

## What's new in v1.0.0

First public release: the context gauge, the 5 hour gauge and the weekly gauge in one band.

Earlier versions: see the GitHub Releases page.

## Why this exists

Long sessions fill the context window and use up your limits while you are busy with the work. You usually find out when the session compacts or a limit stops you.

| | By hand | With the band |
| --- | --- | --- |
| Context | Run `/context` | Shown above the prompt |
| Limits | Run `/usage` | Shown above the prompt |
| Time until a limit resets | Read it in the usage screen | Shown next to the percentage |

## What makes it different

- **Three gauges in one line.** Context, 5 hour limit and weekly limit, side by side.
- **Colour tells you how worried to be.** Green below 50%, yellow from 50%, red from 80%.
- **Labels keep their own colours.** Cyan, violet and orange, so you find a gauge without reading it.
- **Bars, numbers and countdowns.** An 11 block bar, the percentage, tokens used out of the window, and the time left until each limit resets.
- **It only reads and draws.** The mod reads the session's usage figures and draws them. It sends nothing anywhere and writes no files.

## How it works

```mermaid
flowchart LR
  A[session starts] --> C[read usage]
  B[usage changes] --> C
  C --> D[store in session state]
  D --> E[draw the band above the prompt]
```

## Requirements

| What | Check | How to get it |
| --- | --- | --- |
| Claude Code with mod support | `claude --version` (built with 2.1.332) | [Install or update Claude Code](https://code.claude.com/docs/en/setup) |
| Git | `git --version` | [git-scm.com](https://git-scm.com) |
| A subscription plan, for the two limit gauges | `/usage` lists your limits | Without reported limits the band shows context only |

## Settings

There is no settings screen. To change the look, clone the repository and edit `hooks/register.tsx`:

```
git clone https://github.com/jenny-gecglr/usage-limit-band
claude --plugin-dir usage-limit-band
```

| What | Where in `register.tsx` | Default |
| --- | --- | --- |
| Colour thresholds | `tone` | yellow from 50, red from 80 |
| Fill colours | `GREEN`, `YELLOW`, `RED` | green, yellow, red |
| Label colours | `CYAN`, `VIOLET`, `ORANGE` | cyan, violet, orange |
| Bar length | `BAR` | 11 blocks |
| Label text | the `Context`, `5h` and `Week` texts | English |

To run the test:

```
claude plugin test usage-limit-band
```

## Limits

- The numbers come from Claude Code. The mod shows what the session reports.
- The band redraws when usage changes, so a countdown stands still while the session is idle.
- The limit gauges appear only when the account reports those limits.
- The band needs one line above the prompt. A narrow window wraps it.

## FAQ

**Does it use tokens?** No. It draws from figures the session already has and never calls a model.

**Why is the band missing or at 0% at first?** There is no reading yet. It fills in after the first measurement.

**Does it work with other mods?** The band above the prompt holds one row for each mod, so other mods keep their own rows.

## Credits

Cover art made with Google Flow; type set in Cinzel Decorative, Pinyon Script and Cormorant Garamond (OFL).

## License

MIT. See [LICENSE](LICENSE).
