import asyncio
import math
import time
from collections import deque

from starlette.responses import JSONResponse


class PrototypeRateLimiter:
    """Sliding 60-second window, bounded to 1024 client buckets per process."""
    def __init__(self, per_client: int, global_limit: int, clock=time.monotonic):
        self.per_client = per_client
        self.global_limit = global_limit
        self.clock = clock
        self.clients: dict[str, deque[float]] = {}
        self.global_hits: deque[float] = deque()

    def check(self, client: str) -> int | None:
        now = self.clock()
        for key in list(self.clients):
            hits = self.clients[key]
            while hits and hits[0] <= now - 60:
                hits.popleft()
            if not hits:
                del self.clients[key]
        while self.global_hits and self.global_hits[0] <= now - 60:
            self.global_hits.popleft()
        hits = self.clients.get(client)
        if len(self.global_hits) >= self.global_limit:
            return max(1, math.ceil(self.global_hits[0] + 60 - now))
        if hits is not None and len(hits) >= self.per_client:
            return max(1, math.ceil(hits[0] + 60 - now))
        if hits is None:
            if len(self.clients) >= 1024:
                return 60
            hits = self.clients[client] = deque()
        hits.append(now)
        self.global_hits.append(now)
        return None


class AnalyzeGuard:
    """Limits bytes before JSON parsing (including streamed bodies); never logs input."""
    def __init__(self, app, limiter: PrototypeRateLimiter):
        self.app = app
        self.limiter = limiter

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http" or scope["method"] != "POST" or scope["path"].rstrip("/") != "/api/code/analyze":
            return await self.app(scope, receive, send)
        headers = {"Cache-Control": "no-store"}
        retry = self.limiter.check((scope.get("client") or ("unknown", 0))[0])
        if retry is not None:
            return await JSONResponse({"detail": "Analysis rate limit reached. Try again later."}, 429, headers={**headers, "Retry-After": str(retry)})(scope, receive, send)
        body = bytearray()
        try:
            async with asyncio.timeout(5):
                while True:
                    message = await receive()
                    if message["type"] == "http.disconnect":
                        return
                    body.extend(message.get("body", b""))
                    if len(body) > 64_000:
                        return await JSONResponse({"detail": "Request body exceeds 64000 bytes."}, 413, headers=headers)(scope, receive, send)
                    if not message.get("more_body", False):
                        break
        except TimeoutError:
            return await JSONResponse({"detail": "Request body timed out."}, 408, headers=headers)(scope, receive, send)

        consumed = False

        async def replay():
            nonlocal consumed
            if not consumed:
                consumed = True
                return {"type": "http.request", "body": bytes(body), "more_body": False}
            return await receive()

        async def no_cache(message):
            if message["type"] == "http.response.start":
                message.setdefault("headers", []).append((b"cache-control", b"no-store"))
            await send(message)

        return await self.app(scope, replay, no_cache)
