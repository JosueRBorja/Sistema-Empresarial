$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$bundle = Join-Path ([IO.Path]::GetTempPath()) ('awstore-release-' + [guid]::NewGuid().ToString('N'))
$zip = Join-Path $bundle 'backend.zip'
$env:AWSTORE_RELEASE_ARCHIVE = $zip
Push-Location $repo
try {
@"
import os
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile
archive = Path(os.environ['AWSTORE_RELEASE_ARCHIVE'])
archive.parent.mkdir(parents=True, exist_ok=True)
files = list(Path('backend/app').rglob('*.py')) + list(Path('database').glob('*.sql'))
files += [Path('backend/requirements-aws.txt'), Path('backend/requirements-lock.txt'),
          Path('frontend/src/utilidades/caracteristicasProducto.json')]
with ZipFile(archive, 'w', compression=ZIP_DEFLATED) as bundle:
    from zipfile import ZipInfo
    for path in sorted(files):
        entry = ZipInfo(path.as_posix())
        bundle.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED)
"@ | python -
    if ($LASTEXITCODE -ne 0) { throw 'Falló el empaquetado de FastAPI.' }
} finally { Pop-Location }

$zip
