#!/bin/bash
# Convierte img/originales/*.png en JPG ligeros y actualiza la lista de ciudades ilustradas.
set -e
cd "$(dirname "$0")/.."
mkdir -p img/ciudades
for f in img/originales/*.png; do
  o="img/ciudades/$(basename "$f" .png).jpg"
  [ "$o" -nt "$f" ] || sips -Z 1400 -s format jpeg -s formatOptions 72 "$f" --out "$o" >/dev/null
done
{ printf 'export const ILUSTRADAS = ['; ls img/ciudades/*.jpg | xargs -n1 basename | sed "s/\(.*\)\.jpg/'\1',/" | tr -d '\n'; echo '];'; } > js/datos/ilustradas.js
echo "$(ls img/ciudades | wc -l) ciudades, $(du -sh img/ciudades | cut -f1)"
