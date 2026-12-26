# Fork context

Domain vocabulary for **this fork's** customisations on top of `smogon/pokemon-showdown`.
Formats and mods are additive. Where a feature can't be, we patch upstream files in
`sim/`, `server/` and `lib/`, and keep each patch small so upstream syncs stay easy.
List the current patches with `git diff upstream/master...HEAD -- sim server lib`. Use these terms in
architecture reviews and commit messages so the seam between our code and upstream
stays legible.

## Where our changes live

- **`config/custom-formats.ts`** — the **format seam**. Every fork format body lives
  here, across six sections (`Gen 3 Megas`, `surfnWOB Customs`, `Sample Team Randbats`,
  `Yak Attack`, `Archie Madness`, `Other`); each declares a `mod` pointing at a directory under
  `data/mods/`. `sim/dex-formats.ts` merges this file into `config/formats.ts` at
  load, so upstream's list stays near-pristine and rebases cleanly.
- **`config/formats.ts`** — upstream's list, plus only what the seam can't absorb:
  six *bodyless* section headers (they pin each section's slot and column — the
  merge keys sections by name and appends into the existing bucket) and the `column:`
  renumbering our leading sections force downstream. Missing `custom-formats.ts`
  fails **silently**; `test/sim/misc/fork-customs.js` asserts each section survived.
  A visibility policy after the upstream list hides `S/V Singles`, `S/V Doubles`,
  and `Champions` from all selectors and disables their ladders. Their definitions
  remain available so other formats can inherit their rules.
- **`data/mods/<modid>/`** — a **mod**: `scripts.ts` (`inherit: '<parent>'`, `gen: N`)
  plus optional `formats-data.ts` (per-species `tier`) and other data tables. A mod
  inherits its parent's data and overrides selectively. A `formats-data.ts` entry
  *without* `inherit: true` **replaces** the parent species entry; *with* `inherit: true`
  it **merges** over it (see the merge loop in `sim/dex.ts`). A species the child
  doesn't list is inherited unchanged.
- **`test/sim/misc/fork-customs.js`** — the fork's test net (Candidate D): a broad
  ruleTable/mod-data smoke check across every custom format, plus targeted behavior
  tests that pin the engine seams our patches touch.

## Bot battle announcements

`Config.botgamesroom` optionally names a public room created at startup without
autojoin. Battles involving an account in `Config.ladderbots` are announced only
there, using the same account matching as the ladder. Human battles keep their
normal `Config.reportbattles` destinations. The side-server config uses **Bots Games**
(`botsgames`); existing saved room settings are preserved on restart.
`test/server/bot-games.js` covers the reporting split.

## Custom mods / concepts

- **gen3subzu** — the mod backing the `[Gen 3] SU` and `[Gen 3] IU` formats. It
  inherits `gen3` and retags low-tier mons into the fork's
  **sub-ZU tier ladder**: **SU** (*Sub-zero Used*, the tier below ADV ZU) and
  **IU** (*Incredibly Used*, below SU). Keeping the ladder in its own mod is the
  point — before, these tier flips lived in the shared `data/mods/gen3/` and leaked
  into stock Gen 3 formats. The SU/IU banlists ban by tier *tag*, so the tier data
  and the format banlist are coupled: a mon's ladder tier must live in the mod the
  format declares.

- **bonustypemod** — a ruleset (used by `[Gen 3] Tera`) that enables Gen-3
  Terastallization. The engine restricts Tera to Gen 9; the fork also allows it when
  the ruleTable has `bonustypemod`, in two places: `chooseMove` in `sim/side.ts` and
  the Tera type check in `sim/team-validator.ts`. These are **patches on an upstream
  seam**, re-applied on every rebuild-sync. The `gen3tera` behavior test guards the
  `sim/side.ts` one. Chosen over a
  297-line `Scripts.side` override that would silently drift from upstream.

- **PSS split** — `gen3pss` inherits `gen3` and sets each move's category to its Gen 4
  value in its own `moves.ts`;
  `gen4nopss` reassigns move category by *type* (the classic gen1–3 split). Pinned
  by the PSS behavior test.
