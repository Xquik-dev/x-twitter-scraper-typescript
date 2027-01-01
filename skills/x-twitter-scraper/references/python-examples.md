# Xquik Python examples

Python equivalents of the JavaScript examples in SKILL.md.

## Contents

- [Authentication](#authentication)
- [Retry with Exponential Backoff](#retry-with-exponential-backoff)
- [Extraction Workflow](#extraction-workflow)
- [Giveaway Draw](#giveaway-draw)
- [Webhook Handler (Python Standard Library)](#webhook-handler-python-standard-library)

## Authentication

```python
import json
import urllib.error
import urllib.request

def load_secret(name: str) -> str:
    """Read from your agent or platform secret store."""
    raise RuntimeError(f"Configure {name} in your secret store.")

API_KEY = load_secret("XQUIK_API_KEY")
BASE = "https://xquik.com/api/v1"
HEADERS = {"x-api-key": API_KEY, "Content-Type": "application/json"}
```

## Retry with exponential backoff

```python
import time, random

def xquik_fetch(path, method="GET", json_body=None, max_retries=3):
    base_delay = 1.0

    for attempt in range(max_retries + 1):
        retry_after = None
        body = json.dumps(json_body).encode() if json_body is not None else None
        request = urllib.request.Request(
            f"{BASE}{path}", data=body, headers=HEADERS, method=method
        )

        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.loads(response.read())
        except urllib.error.HTTPError as error:
            status = error.code
            payload = json.loads(error.read() or b"{}")
            retry_after = error.headers.get("Retry-After")

        retryable = status == 429 or status >= 500
        if not retryable or attempt == max_retries:
            raise Exception(f"Xquik API {status}: {payload.get('error', 'request failed')}")

        delay = int(retry_after) if retry_after else base_delay * (2 ** attempt) + random.uniform(0, 1)
        time.sleep(delay)
```

## Extraction workflow

```python
# Step 1: Estimate
estimate = xquik_fetch("/extractions/estimate", method="POST", json_body={
    "toolType": "reply_extractor",
    "targetTweetId": "1893704267862470862",
})

if not estimate["allowed"]:
    print(f"Estimate requires {estimate['creditsRequired']}; available {estimate['creditsAvailable']}")
    exit()

# Step 2: Create job
job = xquik_fetch("/extractions", method="POST", json_body={
    "toolType": "reply_extractor",
    "targetTweetId": "1893704267862470862",
})

# Step 3: Poll until complete (large jobs may return "running")
while job["status"] in ("pending", "running"):
    time.sleep(2)
    job = xquik_fetch(f"/extractions/{job['id']}")

# Step 4: Get results
cursor = None
results = []

while True:
    path = f"/extractions/{job['id']}"
    if cursor:
        path += f"?after={cursor}"
    page = xquik_fetch(path)
    results.extend(page["results"])

    if not page["hasMore"]:
        break
    cursor = page["nextCursor"]

print(f"Extracted {len(results)} results")
```

## Giveaway draw

```python
# Create draw with all filters
draw = xquik_fetch("/draws", method="POST", json_body={
    "tweetUrl": "https://x.com/NASA/status/2102882545427714266",
    "winnerCount": 3,
    "backupCount": 2,
    "uniqueAuthorsOnly": True,
    "mustRetweet": True,
    "mustFollowUsername": "NASA",
    "filterMinFollowers": 50,
    "filterAccountAgeDays": 30,
    "requiredKeywords": ["giveaway"],
})

# Get winners
details = xquik_fetch(f"/draws/{draw['id']}")
for winner in details["winners"]:
    role = "BACKUP" if winner["isBackup"] else "WINNER"
    print(f"{role} #{winner['position']}: @{winner['authorUsername']}")
```

## Webhook handler (Python standard library)

```python
import hashlib
import hmac
import json
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

def load_secret(name: str) -> str:
    """Read from your runtime secret store."""
    raise RuntimeError(f"Configure {name} in your secret store.")

# Per-webhook secret from POST /webhooks response, not an Xquik account credential
WEBHOOK_SECRET = load_secret("XQUIK_WEBHOOK_SECRET")
FIVE_MINUTES_MS = 5 * 60 * 1000
seen_nonces: dict[str, int] = {}  # Use Redis/DB in production
processed_hashes = set()  # Use Redis/DB in production

def verify_signature(payload: bytes, timestamp: str, nonce: str, signature: str, secret: str) -> bool:
    if not secret or not secret.strip():
        return False
    if not (timestamp and nonce and signature) or not (timestamp.isascii() and timestamp.isdigit()):
        return False

    sent_at = int(timestamp)
    now_ms = int(time.time() * 1000)
    if abs(now_ms - sent_at) > FIVE_MINUTES_MS:
        return False

    signing_input = f"{timestamp}.{nonce}.".encode("utf-8") + payload
    expected = "sha256=" + hmac.new(secret.encode("utf-8"), signing_input, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(expected, signature):
        return False

    for stored_nonce in [k for k, exp in seen_nonces.items() if exp < now_ms]:
        del seen_nonces[stored_nonce]
    if nonce in seen_nonces:
        return False
    seen_nonces[nonce] = max(now_ms, sent_at) + FIVE_MINUTES_MS
    return True

EVENT_HANDLERS = {
    "tweet.new": lambda u, d: print(f"New tweet from @{u}: {d['text']}"),
    "tweet.reply": lambda u, d: print(f"Reply from @{u}: {d['text']}"),
    "tweet.quote": lambda u, d: print(f"Quote from @{u}: {d['text']}"),
    "tweet.retweet": lambda u, d: print(f"Retweet by @{u}"),
}

class WebhookHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        timestamp = self.headers.get("X-Xquik-Timestamp", "")
        nonce = self.headers.get("X-Xquik-Nonce", "")
        signature = self.headers.get("X-Xquik-Signature", "")
        payload = self.rfile.read(length)

        if not verify_signature(payload, timestamp, nonce, signature, WEBHOOK_SECRET):
            self.send_response(401)
            self.end_headers()
            self.wfile.write(b"Invalid signature")
            return

        event = json.loads(payload.decode("utf-8"))
        if event.get("eventType") == "webhook.test":
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"OK")
            return

        payload_hash = hashlib.sha256(payload).hexdigest()
        if payload_hash in processed_hashes:
            self.send_response(200)
            self.end_headers()
            self.wfile.write(b"Already processed")
            return
        processed_hashes.add(payload_hash)

        handler = EVENT_HANDLERS.get(event["eventType"])
        if handler:
            handler(event["username"], event["data"])

        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"OK")

HTTPServer(("", 3000), WebhookHandler).serve_forever()
```
