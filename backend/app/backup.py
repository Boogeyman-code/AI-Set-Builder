"""Run with writes paused. Snapshots exclude local mail and server configuration."""

import argparse
import os
import shutil
import subprocess
from datetime import datetime, UTC
from pathlib import Path
from app.database.db import engine
from app.services.accounts import storage


def backup(destination):
    url = engine.url
    if url.get_backend_name() != "postgresql":
        raise SystemExit("PostgreSQL required")
    root = storage()
    target = Path(destination).resolve()
    if target.is_relative_to(root):
        raise SystemExit("Choose a destination outside PRIVATE_DIR")
    target.mkdir(parents=True, exist_ok=True, mode=0o700)
    stamp = datetime.now(UTC).strftime("%Y%m%dT%H%M%S%fZ")
    work = target / (stamp + ".partial")
    work.mkdir(mode=0o700)
    env = os.environ.copy()
    for key, value in dict(
        PGHOST=url.host,
        PGPORT=url.port,
        PGUSER=url.username,
        PGPASSWORD=url.password,
        PGDATABASE=url.database,
        PGSSLMODE=url.query.get("sslmode"),
    ).items():
        if value is not None:
            env[key] = str(value)
    subprocess.run(
        ["pg_dump", "-Fc", "-f", str(work / "database.dump")], env=env, check=True
    )
    subprocess.run(
        ["pg_restore", "--list", str(work / "database.dump")],
        stdout=subprocess.DEVNULL,
        check=True,
    )
    media = work / "media"
    media.mkdir(mode=0o700)
    for p in root.iterdir():
        if (
            p.is_file()
            and not p.is_symlink()
            and p.suffix.lower() in (".mp3", ".wav", ".pdf")
        ):
            shutil.copyfile(p, media / p.name)
    work.rename(target / stamp)
    print(target / stamp)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("destination")
    backup(parser.parse_args().destination)
