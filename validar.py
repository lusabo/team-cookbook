import json
from pathlib import Path
from jsonschema import Draft202012Validator, FormatChecker

schema = json.loads(Path("schemas/receita.schema.json").read_text(encoding="utf-8"))
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema, format_checker=FormatChecker())
files = sorted(Path("receitas").glob("*.json"))
if not files:
    raise SystemExit("Nenhuma receita encontrada.")
errors = 0
for file in files:
    print(file)
    if file.is_symlink() or file.stat().st_size > 500000:
        raise SystemExit("Use arquivos comuns de até 500 KB.")
    data = json.loads(file.read_text(encoding="utf-8"))
    for error in validator.iter_errors(data):
        print(error.json_path, error.message)
        errors += 1
if errors:
    raise SystemExit(f"{errors} erro(s) de validação.")
print("Receitas válidas.")
