"""Baixa e verifica os modelos Chatterbox usados no episódio."""
import hashlib
import json
from pathlib import Path
import shutil
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]


def matches(path, expected):
    if not path.is_file() or path.stat().st_size != expected['bytes']:
        return False
    with path.open('rb') as file:
        return hashlib.file_digest(file, 'sha256').hexdigest() == expected['sha256']


def main():
    manifest = json.loads((ROOT / 'resources/chatterbox-modelos.json').read_text(encoding='utf-8'))
    model_dir = ROOT / '.voice/chatterbox'
    base = f"https://huggingface.co/{manifest['repository']}/resolve/{manifest['revision']}/"
    for name, expected in manifest['files'].items():
        path = model_dir / name
        if matches(path, expected):
            print(f'Verificado: {name}')
            continue
        path.parent.mkdir(parents=True, exist_ok=True)
        temporary = path.with_suffix(path.suffix + '.part')
        print(f'Baixando: {name}', flush=True)
        with urlopen(base + name + '?download=true', timeout=40) as response, temporary.open('wb') as output:
            shutil.copyfileobj(response, output, length=1024 * 1024)
        if not matches(temporary, expected):
            raise ValueError(f'Falha na verificação SHA-256: {name}')
        temporary.replace(path)


if __name__ == '__main__':
    main()
