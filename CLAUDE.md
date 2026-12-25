@AGENTS.md

## Running Node (Windows, PowerShell tool)

Node is managed by fnm and is not on PATH. Prefix commands with `fnm exec --using=26`, and call npm as `npm.cmd` (plain `npm` fails to spawn).

`python` and `python3` are stubs that hang. Never run them; script in Node instead.

## Checks

Tests (to run one file, add its path after `--run`):

```powershell
fnm exec --using=26 npm.cmd run -s test -- --run --reporter=dot --silent=passed-only
```

Lint:

```powershell
fnm exec --using=26 npm.cmd run -s lint -- --quiet
```

Build and type check:

```powershell
$o = fnm exec --using=26 npm.cmd run -s build; if ($LASTEXITCODE) { $o | Select-Object -Last 40 } else { 'build ok' }
```

There are no browser tests in the repository. Check the interface as `.claude/rules/ui-checks.md` says.

## Read only when the task needs it

- Visual changes: `DESIGN.md`
- Cycle, week and year logic: `lib/calendar/`
- Stored data: `lib/storage.ts`, `lib/preferences.ts`, `lib/calendar/cycle-names.ts`

## Rules

- The app has live users. localStorage keys and value formats must stay compatible with data already saved.
- A push to `main` deploys to production. Do not merge into or push to `main` without my approval.
- Subagents: set the model explicitly, run at most 2 at a time, and ask for a short summary with a stated length limit.
- Browser checks: while working, check only the views, sizes, themes and languages the change can affect. Run the full matrix once, at the end.
- Reports: short. State what changed, what was verified and what was not. Do not paste passing output.
