# extract.py

Regenerates `public/data.json` from SPACE GASS 14.5's standard section libraries.

## Prerequisites

- Windows with **SPACE GASS 14.5** installed at
  `C:\Program Files\SPACE GASS 14.5\` (default location).
- Python 3.9+ (no third-party packages required).

## Run

```powershell
python scripts/extract.py
```

The script reads the `.lib` files from `C:\Program Files\SPACE GASS 14.5\Standard Libraries`
and writes the processed library to `public/data.json`.

Re-run it whenever SPACE GASS is updated or the standard libraries change on your PC.
