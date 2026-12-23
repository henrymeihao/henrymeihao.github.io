---
time: 2026-12-24T02:35+08:00
kind: decision
paths: [scripts/templates.mjs, src/assets/style.css, tests/templates.test.mjs, docs/implementation.md]
relates: [20261116-1130-writing-search-on-demand]
---

# Remove the information icon from article search results

## Trigger
用户在文章搜索列表中指出每个标题左侧的圆圈 i 图标：「这个是啥」「啥都不会开」，并提出修改。

## Decision
- Remove the decorative `icons.about` SVG from every `.search-result` row.
- Keep the article title, date, selected-row keyboard hint, and existing search behavior unchanged.
- Remove the now-unused `.search-result > svg` styling and bump the stylesheet cache version.
- Add a template regression test and document the text-first row layout.

## Alternatives considered
- Keep the icon and add a tooltip or interaction: rejected because it has no meaningful action or information to expose.
- Replace it with a different decorative icon: rejected because the row already has clear title and date content.

## Consequences
Search results become denser and no longer imply that each row has a separate information action. The navigation's 「关于」 icon remains unchanged.

## Verification
The template test asserts that search result rows begin with the title and contain no SVG icon. The existing GitHub Actions workflow runs `npm test` and `npm run build` on pushes to `main`, then commits generated site files. Local preview is not available through the connected GitHub interface and must be checked against the deployed page after the workflow completes.
