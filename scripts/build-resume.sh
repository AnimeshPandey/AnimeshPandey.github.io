#!/usr/bin/env bash
# Usage: scripts/build-resume.sh [output.pdf]  (needs tectonic and poppler-utils on PATH or ./tectonic)
set -euo pipefail
cd "$(dirname "$0")/.."
TECTONIC="$(command -v tectonic || echo ./tectonic)"
"$TECTONIC" animesh_pandey_resume.tex
pdfinfo animesh_pandey_resume.pdf
pdffonts animesh_pandey_resume.pdf
pdftotext animesh_pandey_resume.pdf resume.txt
for s in "Animesh Pandey" "animeshpandey1909@gmail.com" "Senior Frontend Engineer" "Summary" "Skills" "Work Experience" "Projects" "Education" "React" "TypeScript" "Lifesight" "Tekion" "Dec 2025"; do
  grep -qF "$s" resume.txt || { echo "::error::'$s' not found in extracted text"; exit 1; }
done
if grep -q $'—' resume.txt; then echo "::error::em dash in resume text"; exit 1; fi
if grep -qP '[\x{FB00}-\x{FB06}]' resume.txt; then echo "::error::ligature glyphs in extracted text"; exit 1; fi
if [ -n "${1:-}" ]; then cp animesh_pandey_resume.pdf "$1"; echo "✓ resume copied to $1"; fi
