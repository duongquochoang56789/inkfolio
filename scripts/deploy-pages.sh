#!/usr/bin/env sh
set -eu
REPO_URL="$(git remote get-url origin)"
USER_NAME="$(git config user.name || echo 'duongquochoang56789')"
USER_EMAIL="$(git config user.email || echo 'duongquochoang56789@users.noreply.github.com')"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT
cp -R dist/. "$TMP_DIR/"
touch "$TMP_DIR/.nojekyll"
cd "$TMP_DIR"
git init -b gh-pages >/dev/null
git config user.name "$USER_NAME"
git config user.email "$USER_EMAIL"
git add -A
git commit -m "Deploy Inkfolio to GitHub Pages" >/dev/null
git push --force "$REPO_URL" gh-pages:gh-pages
