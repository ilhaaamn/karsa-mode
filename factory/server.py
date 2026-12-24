import asyncio

from fastapi import FastAPI, Request
from fastapi.responses import Response, StreamingResponse
from fastapi.staticfiles import StaticFiles

from .store import ROOT, connect, snapshot


def serve(port):
    import uvicorn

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
    def tasks():
        db = connect()
        try:
            db.execute("BEGIN")
            return snapshot(db)
        finally:
            db.close()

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

    app.mount("/", StaticFiles(directory=ROOT / "dashboard/dist", html=True))
    uvicorn.run(app, host="127.0.0.1", port=port)
