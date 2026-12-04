#!/usr/bin/env bash
# Called by the preview job. Pushes this PR's screenshots to the orphan pr-assets branch, then
# writes (or updates) one PR comment with the preview URL and the 1440/390 screenshots.
set -euo pipefail
: "${PR:?}" "${SHA:?}" "${PREVIEW_URL:?}" "${GH_TOKEN:?}" "${GITHUB_REPOSITORY:?}"

short=${SHA::7}
dest="pr-$PR/$short"
dir=$(mktemp -d)
remote="${ASSETS_REMOTE:-https://x-access-token:${GH_TOKEN}@github.com/${GITHUB_REPOSITORY}.git}"
bot=(-c "user.name=github-actions[bot]" -c "user.email=41898282+github-actions[bot]@users.noreply.github.com")

if git ls-remote --exit-code --heads "$remote" pr-assets >/dev/null 2>&1; then
  git clone --quiet --depth 1 --branch pr-assets "$remote" "$dir"
else
  git init --quiet "$dir"
  git -C "$dir" checkout --quiet --orphan pr-assets
  git -C "$dir" remote add origin "$remote"
  printf '# PR screenshots\n\nWritten by CI for pull-request comments. Not part of the site.\n' >"$dir/README.md"
fi

mkdir -p "$dir/$dest"
cp artifacts/screenshots/*.png "$dir/$dest/"
git -C "$dir" add -A
git -C "$dir" "${bot[@]}" commit --quiet -m "Screenshots for PR #$PR at $short"
# Another PR may push to pr-assets at the same moment: rebase and retry.
for attempt in 1 2 3; do
  git -C "$dir" push --quiet origin HEAD:pr-assets && break
  [ "$attempt" = 3 ] && exit 1
  git -C "$dir" "${bot[@]}" pull --quiet --rebase origin pr-assets
done

raw="https://raw.githubusercontent.com/${GITHUB_REPOSITORY}/pr-assets/$dest"
marker="<!-- preview-comment -->"
rows=""
for wide in artifacts/screenshots/*-1440.png; do
  route=$(basename "$wide" -1440.png)
  rows+="| \`$route\` | <img src=\"$raw/$route-1440.png\" width=\"480\" alt=\"$route at 1440\"> | <img src=\"$raw/$route-390.png\" width=\"160\" alt=\"$route at 390\"> |"$'\n'
done

body="$marker
### Preview

$PREVIEW_URL (commit \`$short\`)

| Route | 1440 | 390 |
|---|---|---|
$rows"

id=$(gh api --paginate "repos/$GITHUB_REPOSITORY/issues/$PR/comments" \
  --jq ".[] | select(.user.login == \"github-actions[bot]\" and (.body | startswith(\"$marker\"))) | .id" | head -1)
if [ -n "$id" ]; then
  gh api -X PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -f body="$body" >/dev/null
else
  gh api "repos/$GITHUB_REPOSITORY/issues/$PR/comments" -f body="$body" >/dev/null
fi
echo "Preview comment updated on PR #$PR"
