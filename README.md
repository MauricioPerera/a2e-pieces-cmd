# a2e-pieces-cmd

Pieces de **comandos deterministas** para [A2E](https://github.com/MauricioPerera/a2e-engine): en vez de darle al agente shell arbitrario, le das un **menú de acciones de terminal vetadas y acotadas** (deterministas, validadas, auditables, componibles).

Parte del estándar **`a2e-pieces-<categoría>`** — colecciones de pieces A2E agrupadas por dominio (`-cmd` = comandos/terminal).

## Pieces

| Piece | Patrón | Actions |
|---|---|---|
| `@automators/piece-shell` | runner **acotado por allowlist** | `run(bin, args, cwd)` — solo binarios permitidos (`git`, `sqlite3`, `echo`, `ls`, `cat`, …); cualquier otro → `command not allowed` |
| `@automators/piece-git` | acciones **con propósito** | `version`, `clone(url, dir?)`, `log(dir, max?)`, `status(dir)` |
| `@automators/piece-sqlite` | acción específica | `query(db, sql)`, `exec(db, sql)` (requiere el binario `sqlite3`) |

Todas usan **`execFile` con array de args y `shell:false`** → cero inyección de shell. Determinista: el mismo input produce el mismo comando.

## Modelo de seguridad (honesto)

Estas pieces **ejecutan comandos** — y lo **declaran**: cada una trae un `piece-manifest.json` con `"executesCode": true`. Al validarlas, el SDK de A2E emite un **warn `executes-code`** (capacidad declarada, vetada por el operador), no la oculta. Implicaciones:

- **El análisis estático es una señal, no una garantía** (es evadible por ofuscación). La declaración honesta es el contrato.
- **Confianza:** en self-host, tú autoras/vetas qué pieces hay. El agente queda limitado a las actions que expusiste.
- **Pieces no confiables (importadas de un repo de terceros):** la contención real es el **sandbox bwrap** del flujo de importación — el código corre confinado (sin red, FS aislado) al construir/extraer metadata; y el warn `executes-code` te avisa "esta piece corre comandos" para que decidas.

## Uso

### A) Self-host directo
Añade los `dist/` (construidos) a `AP_CUSTOM_PIECES_PATHS` de tu motor A2E y registra las pieces en el catálogo, igual que cualquier custom piece.

### B) Importar como repo externo (flujo T2)
Apunta el motor A2E a este repo y deja que lo importe vetado:
```
POST /sources/discover  { "source": "https://github.com/MauricioPerera/a2e-pieces-cmd" }
POST /sources/build     { "sourceDir": "<workdir>", "pieces": ["@automators/piece-git", ...] }   # con X-Admin-Token
```
El build corre en el **sandbox bwrap** (contenido), valida (verás el warn `executes-code`), y produce un **catálogo aislado** que el agente puede usar. Ver [a2e-engine · import T2](https://github.com/MauricioPerera/a2e-engine).

## Estructura

```
packages/pieces/community/
  shell/   git/   sqlite/      # cada una: package.json, src/, piece-manifest.json
```

Sin deps de terceros (solo el framework de pieces vía alias + builtins de Node) → bundlean limpio desde un repo externo.

## Licencia
MIT · © Mauricio Perera
