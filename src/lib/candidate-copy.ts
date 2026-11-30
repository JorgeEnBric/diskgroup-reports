/**
 * Texto que se copia al portapapeles desde la tabla "Discos candidatos".
 * Se usa String.raw para conservar literalmente comillas, `$` y saltos de línea.
 */
export function buildCandidateCopyText(path: string): string {
  const diskPath = path.trim();
  const fn = `Valido_disco() {
V=$(printf '\\033[32m'); R=$(printf '\\033[31m'); N=$(printf '\\033[0m'); d=$1; [ -e "$d" ] || return 1; ls -l "$d"; r=$d
while [ -L "$r" ]; do t=$(ls -ld "$r" | sed 's/.* -> //'); case $t in /*) r=$t ;; *) r=$(dirname "$r")/$t ;; esac; done
set -- $(ls -ld "$r" | awk '{print $5, $6}'); [ -n "$2" ] || return 1; ls -l "$(dirname "$r")" | awk -v a="$1" -v b="$2" '$5==a && $6==b'
echo; echo "Validando identificador del disco"; DISK=$(basename "$r"); DISK=\${DISK#r}; case "$(uname)" in AIX) ID=$(lsattr -El "$DISK" -a unique_id -F value 2>/dev/null); echo "UNIQUE_ID: $ID"; case "$ID" in "") printf '%s\\n' "\${R}ERROR: Sin identificador UNIQUE_ID\${N}" ;; *[[:space:]]*) printf '%s\\n' "\${R}ERROR: UNIQUE_ID contiene espacios\${N}" ;; *) printf '%s\\n' "\${V}OK: UNIQUE_ID válido y sin espacios\${N}" ;; esac ;; Linux) DEV=$(readlink -f "$d" 2>/dev/null); ID=$(udevadm info --query=property --name="$DEV" 2>/dev/null | awk -F= '/^ID_SCSI_SERIAL=/ {print $2; exit}'); echo "ID_SCSI_SERIAL: $ID"; case "$ID" in "") printf '%s\\n' "\${R}ERROR: Sin ID_SCSI_SERIAL\${N}" ;; *[[:space:]]*) printf '%s\\n' "\${R}ERROR: ID_SCSI_SERIAL contiene espacios\${N}" ;; *) printf '%s\\n' "\${V}OK: ID_SCSI_SERIAL válido y sin espacios\${N}" ;; esac ;; *) printf '%s\\n' "\${R}ADVERTENCIA: Sistema operativo no soportado para validar identificador\${N}" ;; esac
echo; echo "Validando cabecera"; cabecera=$(kfed read "$d" 2>/dev/null); echo "$cabecera"; echo
if echo "$cabecera" | grep -q "KFBTYP_INVALID"; then printf '%s\\n' "\${V}OK: Disco disponible para ser agregado al diskgroup - KFBTYP_INVALID\${N}"; elif echo "$cabecera" | grep -q "KFDHDR_MEMBER"; then printf '%s\\n' "\${R}PELIGRO: Disco en uso - KFDHDR_MEMBER\${N}"; elif echo "$cabecera" | grep -q "KFDHDR_FORMER"; then printf '%s\\n' "\${R}PRECAUCION: Disco FORMER\${N}"; else printf '%s\\n' "\${R}ADVERTENCIA: Estado de cabecera no identificado\${N}"; fi
echo; echo "Validando permisos"; SO=$(uname)
ls -l "$(dirname "$r")" | awk -v a="$1" -v b="$2" -v V="$V" -v R="$R" -v N="$N" -v SO="$SO" '$5==a && $6==b {nombre=$NF; perm=$1; sub(/[.+]$/,"",perm); if(SO=="AIX"){if(nombre~/^r/){if(perm=="crw-rw----"&&$3=="oracle"&&$4=="oinstall") print V "Permisos de " nombre " están correctos al ser " perm " y propietarios correctos al ser " $3 " " $4 " OK" N; else print R "Permisos de " nombre " NO son correctos: " perm " " $3 " " $4 N}else{if(perm=="brw-------"&&$3=="root"&&$4=="system") print V "Permisos de " nombre " están correctos al ser " perm " y propietarios correctos al ser " $3 " " $4 " OK" N; else print R "Permisos de " nombre " NO son correctos: " perm " " $3 " " $4 N}}else if(SO=="Linux"){if(perm=="brw-rw----"&&$3=="oracle"&&$4=="oinstall") print V "Permisos de " nombre " están correctos al ser " perm " y propietarios correctos al ser " $3 " " $4 " OK" N; else print R "Permisos de " nombre " NO son correctos: " perm " " $3 " " $4 N}}'
}
`;

  const safePath = "'" + diskPath.replace(/'/g, "'\\''") + "'";
  return diskPath ? fn + "Valido_disco " + safePath : fn.trimEnd();
}
