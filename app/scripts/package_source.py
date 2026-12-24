from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

project = Path(__file__).resolve().parents[1]
output = project.parent / "my-english-hours-source.zip"
excluded = {"node_modules", "dist", "test-results", "playwright-report"}

with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    for path in sorted(project.rglob("*")):
        if not path.is_file():
            continue
        relative = path.relative_to(project)
        if excluded.intersection(relative.parts):
            continue
        archive.write(path, Path("app") / relative)

with ZipFile(output) as archive:
    assert archive.testzip() is None
    names = set(archive.namelist())
    assert "app/src/App.tsx" in names
    assert "app/public/sounds/soft-click.mp3" in names
    assert "app/package.json" in names
    print(f"Archive: {output}")
    print(f"Files: {len(names)}")
    print(f"Size: {output.stat().st_size} bytes")
