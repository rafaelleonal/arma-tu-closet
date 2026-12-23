#!/bin/bash
# Run from the project root on the signing Mac. Never select a previous build.
set -euo pipefail
eas=(pnpm --config.dlx-cache-max-age=10080 dlx eas-cli@28.2.0)
unset APP_VARIANT EXPO_PUBLIC_TRY_ON_EXAMPLE EXPO_PUBLIC_SHOW_COMING_SOON
export EXPO_NO_DOTENV=1

# A build must be reproducible: its number points to one commit.
if [[ -n $(git status --porcelain) ]]; then
  echo "Hay cambios sin commit. Confírmalos antes de compilar para TestFlight."
  exit 1
fi
commit=$(git rev-parse HEAD)

echo "Comprobando el entorno del Espejo antes de reservar una build…"
"${eas[@]}" env:exec production 'node --import tsx scripts/check-testflight.mjs' --non-interactive
pnpm test
pnpm qa:release

TENUE_ARTIFACT_DIR=$(mktemp -d "${TMPDIR:-/tmp}/tenue-shop.XXXXXX")
export TENUE_ARTIFACT_DIR
ipa="$TENUE_ARTIFACT_DIR/Tenue.ipa"
expanded="$TENUE_ARTIFACT_DIR/check"
cleanup() {
  rm -rf "$expanded"
  if [[ -f "$ipa" ]]; then
    echo "Archivo conservado en $ipa"
  else
    rmdir "$TENUE_ARTIFACT_DIR" 2>/dev/null || true
  fi
}
trap cleanup EXIT
"${eas[@]}" env:exec production \
  'pnpm --config.dlx-cache-max-age=10080 dlx eas-cli@28.2.0 build --platform ios --profile testflight-shop --local --non-interactive --output "$TENUE_ARTIFACT_DIR/Tenue.ipa"' \
  --non-interactive

unzip -q "$ipa" -d "$expanded"
app="$expanded/Payload/Tenue.app"
plist() { /usr/bin/plutil -extract "$1" raw -o - "$app/Info.plist"; }
[[ $(plist CFBundleIdentifier) == mx.rafaleon.outfit ]] || { echo "Identificador de Tenue incorrecto."; exit 1; }
build=$(plist CFBundleVersion)
[[ "$build" =~ ^[0-9]+$ ]] || { echo "Número de build inválido."; exit 1; }
contains() {
  LC_ALL=C grep -aFq "$2" "$1" || { echo "Envío detenido. Falta $2 en la build $build."; exit 1; }
}
contains "$app/main.jsbundle" purchase-01e-flow
contains "$app/main.jsbundle" inline-fit-flow
contains "$app/main.jsbundle" purchase-home
contains "$app/$(plist CFBundleExecutable)" LabelReaderFailed
contains "$app/$(plist CFBundleExecutable)" PurchaseCutoutFailed
/usr/bin/codesign --verify --strict "$app"

echo "Enviando Tenue $(plist CFBundleShortVersionString) ($build) a TestFlight…"
submit=("${eas[@]}" submit --platform ios --profile testflight --path "$ipa" --non-interactive --no-auto-testflight-setup --wait)
if ! "${submit[@]}"; then
  echo "Revisa primero si Apple ya recibió la build $build. Si el envío falló, puedes reintentarlo sin recompilar."
  printf '%q ' "${submit[@]}"
  printf '\n'
  exit 1
fi
rm -f "$ipa"
git tag -a "build-$build" "$commit" -m "Tenue $(plist CFBundleShortVersionString) ($build), perfil testflight-shop"
echo "Envío completado. Comprueba el procesamiento y el acceso a la build $build en TestFlight."
