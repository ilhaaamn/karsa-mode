import asyncio
import secrets
import sqlite3
from contextlib import closing

from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import Response, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .lifecycle import manage
from .store import ROOT, connect, snapshot


def create_app(port, token, static_dir=ROOT / 'dashboard/dist'):

    app = FastAPI(openapi_url=None, docs_url=None, redoc_url=None)

    @app.middleware("http")
    async def local(request: Request, call_next):
        if request.headers.get("host") not in (
            f"localhost:{port}",
            f"127.0.0.1:{port}",
        ):
            return Response(status_code=403)
        response = await call_next(request)
        response.headers["Cache-Control"] = "no-store"
        response.headers["X-Frame-Options"] = "DENY"
        return response

    @app.get("/api/tasks")
    def tasks(archived: bool = False):
        db = connect()
        try:
            db.execute("BEGIN")
            return snapshot(db, archived)
        finally:
            db.close()

    @app.post("/api/tasks/{key}/{action}")
    def change(key: str, action: str, request: Request, body: dict):
        host = request.headers["host"]
        auth = request.headers.get("authorization", "")
        if (request.headers.get("origin") != f"http://{host}"
                or not secrets.compare_digest(auth.encode(), f"Bearer {token}".encode())):
            raise HTTPException(403, "Open the management link printed by karsa dashboard")
        if action == "delete" and body.get("confirm") != key:
            raise HTTPException(400, "Type the full task ID to confirm deletion")
        try:
            with closing(connect()) as db:
                return manage(db, key, action, confirm=action == "delete")
        except ValueError as exc:
            raise HTTPException(409, str(exc)) from exc
        except (OSError, sqlite3.Error) as exc:
            raise HTTPException(503, "Check storage and permissions, then retry") from exc

    @app.get("/api/events")
    async def events():
        async def stream():
            db = connect()
            try:
                last = None
                while True:
                    version = db.execute("PRAGMA data_version").fetchone()[0]
                    if version != last:
                        last = version
                        yield f"data: {version}\n\n"
                    await asyncio.sleep(1)
            finally:
                db.close()

        return StreamingResponse(stream(), media_type="text/event-stream")

    app.mount("/", StaticFiles(directory=static_dir, html=True))
    return app


def serve(port):
    import uvicorn

    token = secrets.token_urlsafe(32)
    app = create_app(port, token)
    print(f"Private management link: http://127.0.0.1:{port}/#manage={token}", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=port)
