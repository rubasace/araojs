#!/usr/bin/env bash
set -euo pipefail

# Installs the Arao skill into every agent harness on this machine.
#
# Clones the requested ref into a temporary directory, materialises
# skills/arao under ~/.agent/araojs/, throws the clone away, and links each
# harness to that copy. There is no working tree serving the skill: the copy
# is disposable, rebuilt from scratch on every run, and reinstalling repairs it.
#
#   gh api repos/rubasace/araojs/contents/.install/install.sh \
#     -H "Accept: application/vnd.github.raw" | bash
#
# Environment overrides:
#   REF=<ref>                  branch, tag or SHA    (default: main)
#   SKILLS_INSTALL_ROOT=<dir>  materialisation root  (default: ~/.agent)

REPO="rubasace/araojs"
REF="${REF:-main}"
SKILLS_INSTALL_ROOT="${SKILLS_INSTALL_ROOT:-$HOME/.agent}"
SKILLS=(arao)

# Skills directory of each harness, relative to $HOME. One is only touched
# when its parent (~/.cursor for ~/.cursor/skills) already exists.
# OpenCode also reads ~/.claude/skills, so the first line serves it too.
HARNESSES=(.claude/skills .codex/skills .cursor/skills .gemini/skills)

dest="$SKILLS_INSTALL_ROOT/araojs"
log() { printf '%s\n' "$*"; }
die() { printf 'error: %s\n' "$*" >&2; exit 1; }

tmp="$(mktemp -d)"
staging="$SKILLS_INSTALL_ROOT/.araojs.staging.$$"
old="$SKILLS_INSTALL_ROOT/.araojs.old.$$"
trap 'rm -rf "$tmp" "$staging" "$old"' EXIT

# --- clone the requested ref (a branch, a tag or a commit SHA)
log "cloning $REPO@$REF ..."
git init -q "$tmp/repo"
git -C "$tmp/repo" remote add origin "https://github.com/$REPO.git"
git -C "$tmp/repo" fetch -q --depth 1 origin "$REF" \
  || die "cannot fetch $REPO@$REF — check the ref exists on the remote"
git -C "$tmp/repo" checkout -q FETCH_HEAD
sha="$(git -C "$tmp/repo" rev-parse HEAD)"
log "at $sha"

# --- materialise into staging, then swap the whole tree in with a rename
mkdir -p "$staging/skills"
for name in "${SKILLS[@]}"; do
  [ -f "$tmp/repo/skills/$name/SKILL.md" ] || die "no skill at skills/$name"
  cp -R "$tmp/repo/skills/$name" "$staging/skills/$name"
done

cat > "$staging/.installed" <<INFO
repo:   $REPO
ref:    $REF
commit: $sha
at:     $(date -u +%Y-%m-%dT%H:%M:%SZ)
INFO

cat > "$staging/README.md" <<INFO
# araojs — skills, installed

**Do not edit anything in this directory.** It is a disposable copy, rebuilt
from scratch on every install, and changes made here are lost on the next one.

The source is \`$REPO\`, at \`$REF\`. To change the skill, open a pull request
there. To reinstall:

    gh api repos/$REPO/contents/.install/install.sh \\
      -H "Accept: application/vnd.github.raw" | bash

See \`.installed\` for the exact commit this copy was built from.
INFO

[ -e "$dest" ] && mv "$dest" "$old"
mv "$staging" "$dest"
log "materialised: $dest (${SKILLS[*]})"

# --- link each harness. A link is ours when it points into $dest/skills;
# ours that name no current skill are removed, anyone else's are never touched.
for rel in "${HARNESSES[@]}"; do
  root="$HOME/$rel"
  [ -d "$(dirname "$root")" ] || continue
  log "$rel:"
  mkdir -p "$root"
  for link in "$root"/*; do
    [ -L "$link" ] || continue
    case "$(readlink "$link")" in "$dest/skills/"*) ;; *) continue ;; esac
    name="$(basename "$link")"
    [[ " ${SKILLS[*]} " == *" $name "* ]] && continue
    rm "$link" && log "  removed: $name (not an araojs skill)"
  done
  for name in "${SKILLS[@]}"; do
    if [ -e "$root/$name" ] && [ ! -L "$root/$name" ]; then
      log "  skip: $name (not a link, left alone)"; continue
    fi
    [ "$(readlink "$root/$name" 2>/dev/null)" = "$dest/skills/$name" ] && continue
    ln -sfn "$dest/skills/$name" "$root/$name"
    log "  linked: $name"
  done
done

log "done."
