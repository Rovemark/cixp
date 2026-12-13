# Contributing to CIXP

The most useful contribution is a case that changes the boundary of a claim. An implementation in another language, a failed reproduction or a clearer translation can all do that.

## Reproduce first

Use Node.js 22.13 or later with built-in SQLite. Fork the repository, clone your fork and create a topic branch from `develop`. There are no dependencies to install.

```sh
git switch develop
git switch -c topic/describe-your-change
node --test
node research/reproduce.js
node panel/start.js
```

Compare the JSON output with [the published results](research/results.json). A change in measured results needs a methodological explanation. For UI changes, test both a narrow screen and desktop, switching languages before and after a run.

## Choose a contribution

- **Protocol.** Describe one valid exchange, one rejection and what an older reader observes. Include the byte representation if the signed material changes. See the [wire profile](spec/cache-lab.md).
- **Evidence.** Identify the claim, competing explanation, controlled variable, stopping rule and observed failures. Keep deterministic reproductions separate from a statistical study.
- **Translation.** Update the corresponding guide under `docs` and any affected labels in `panel/messages.js`. Preserve commands, identifiers and placeholders. Check the same operation in the translated interface.
- **Implementation.** Keep the loopback and synthetic-data boundaries explicit. Include a minimal regression test for a behavior change.

## Submit

Open a pull request against `develop`. State why the change matters, how to reproduce it and which cases remain untested. Use synthetic data. Check the diff for keys, SQLite files, local paths and unrelated changes. Contributions are submitted under [Apache-2.0](LICENSE). Follow the [code of conduct](CODE_OF_CONDUCT.md) and [security reporting policy](SECURITY.md).
