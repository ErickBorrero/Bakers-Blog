#!/usr/bin/env bash
# Netlify runs this before every build. Exit 0 = skip the build, exit 1 = build.
# Skipped builds don't use build minutes/credits.

# Always build when Contentful publishes something (the build hook).
if [ -n "$INCOMING_HOOK_TITLE" ]; then
  echo "Build hook ($INCOMING_HOOK_TITLE): building."
  exit 1
fi

# Only main is the live site. Work-in-progress branches (like pending-changes) never build.
if [ "$BRANCH" != "main" ]; then
  echo "Branch '$BRANCH' isn't main: skipping build."
  exit 0
fi

# On main, skip if the push only changed notes/docs (*.md, .github), e.g. CONTENT-GAPS.md.
if [ -n "$CACHED_COMMIT_REF" ] && [ "$CACHED_COMMIT_REF" != "$COMMIT_REF" ]; then
  if git diff --quiet "$CACHED_COMMIT_REF" "$COMMIT_REF" -- . ':(exclude)*.md' ':(exclude).github'; then
    echo "Only docs changed: skipping build."
    exit 0
  fi
fi

echo "Site files changed: building."
exit 1
