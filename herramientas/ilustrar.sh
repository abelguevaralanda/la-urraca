#!/bin/bash
# Genera las ciudades que falten, de 3 en 3. Se puede relanzar: salta las existentes.
cd "$(dirname "$0")/.."
una() {
  IFS=$'\t' read -r id escena <<<"$1"; f="$PWD/img/originales/$id.png"
  [ -e "$f" ] && exit 0
  ~/.claude/skills/imagen-gpt/generar.sh "$f" "Original mid-century travel-poster style illustration, landscape 3:2. Flat geometric shapes, subtle print grain, warm marigold and tomato tones against deep petrol blue. No people, no text, no letters, no logos, no border. Keep the lower fifth calm and dark for interface overlay. Scene: $escena."
}
export -f una
tr '\n' '\0' < herramientas/escenas.tsv | xargs -0 -P 3 -I{} bash -c 'una "$1"' _ {}
echo "Total: $(ls img/originales/*.png | wc -l)"
