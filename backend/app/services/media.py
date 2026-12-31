import secrets, subprocess, zipfile, tempfile
from fastapi import HTTPException
from fastapi.responses import StreamingResponse
from app.services.accounts import storage


def store_file(upload, suffix, limit):
    path = storage() / (secrets.token_hex(24) + suffix)
    size = 0
    try:
        with path.open("xb") as out:
            while chunk := upload.file.read(65536):
                size += len(chunk)
                if size > limit:
                    raise HTTPException(413, "File exceeds the upload limit.")
                out.write(chunk)
        if not size:
            raise HTTPException(422, "Empty upload.")
        return path
    except Exception:
        path.unlink(missing_ok=True)
        raise


def save_release(db, record, audio, proof):
    suffix = "." + (audio.filename or "").lower().split(".")[-1]
    if suffix not in (".mp3", ".wav"):
        raise HTTPException(422, "Upload MP3 or WAV.")
    path = store_file(audio, suffix, 100 * 1024**2)
    preview = storage() / (path.name + ".preview.mp3")
    documents = None
    try:
        documents = store_file(proof, ".pdf", 4 * 1024**2)
        with documents.open("rb") as doc:
            if doc.read(5) != b"%PDF-":
                raise HTTPException(422, "Attach a PDF rights document.")
        cmd = [
            "ffmpeg",
            "-nostdin",
            "-v",
            "error",
            "-xerror",
            "-protocol_whitelist",
            "file",
            "-f",
            suffix[1:],
            "-i",
            str(path),
            "-map",
            "0:a:0",
            "-map_metadata",
            "-1",
            "-t",
            "20",
            "-b:a",
            "96k",
            str(preview),
        ]
        try:
            subprocess.run(
                cmd,
                timeout=40,
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if preview.stat().st_size < 1000:
                raise ValueError
        except FileNotFoundError:
            raise HTTPException(503, "FFmpeg is required on the server.") from None
        except (ValueError, subprocess.SubprocessError):
            raise HTTPException(422, "Unable to read this audio file.") from None
        record.audio = path.name
        record.evidence = documents.name
        db.add(record)
        db.commit()
    except Exception:
        for p in (path, preview, documents):
            if p:
                p.unlink(missing_ok=True)
        raise


def package(items):
    paths = [storage() / i.audio for i in items]
    if not all(p.is_file() for p in paths):
        raise HTTPException(409, "File unavailable. Credits unchanged.")
    if sum(p.stat().st_size for p in paths) > 512 * 1024**2:
        raise HTTPException(413, "Split this selection into smaller downloads.")
    if len(paths) == 1:
        return paths[0].open("rb"), "release-" + str(items[0].id) + paths[0].suffix
    fp = tempfile.TemporaryFile()
    with zipfile.ZipFile(fp, "w") as archive:
        for item, path in zip(items, paths):
            archive.write(path, f"release-{item.id}{path.suffix}")
    fp.seek(0)
    return fp, "DJ-crate.zip"


def stream(fp, name):
    def chunks():
        with fp:
            while block := fp.read(131072):
                yield block

    return StreamingResponse(
        chunks(),
        media_type="application/octet-stream",
        headers={"Content-Disposition": f'attachment; filename="{name}"'},
    )
