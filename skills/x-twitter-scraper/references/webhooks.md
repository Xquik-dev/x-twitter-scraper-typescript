# Xquik webhooks

Receive real-time event notifications at your HTTPS endpoints with HMAC-SHA256 signature verification.

## Contents

- [Setup](#setup)
- [Webhook Payload](#webhook-payload)
- [Signature Verification](#signature-verification)
- [Security Checklist](#security-checklist)
- [Idempotency](#idempotency)
- [Retry Policy](#retry-policy)
- [Local Testing](#local-testing)

## Setup

1. Create at least 1 active monitor (`POST /monitors`)
2. Register a webhook endpoint (`POST /webhooks`)
3. Save the `secret` from the response (shown only once)
4. Build a handler that verifies signatures before processing

## Webhook payload

Every delivery sends a `POST` request to your URL with this JSON body.

```json
{
  "eventType": "tweet.new",
  "username": "elonmusk",
  "data": {
    "tweetId": "1893556789012345678",
    "text": "Hello world",
    "metrics": { "likes": 3200, "retweets": 890, "replies": 245 }
  }
}
```

## Signature verification

Every delivery carries three signing headers:

- `X-Xquik-Timestamp` holds Unix epoch time in milliseconds as ASCII digits.
- `X-Xquik-Nonce` holds 16 random bytes encoded as 32 lowercase hex characters.
- `X-Xquik-Signature` holds `sha256=` plus lowercase hex HMAC-SHA256 of `<timestamp>.<nonce>.<rawBody>` keyed with your webhook secret.

Verify raw request bytes before parsing JSON. Reject timestamps more than 5 minutes (300,000 ms) from now, compare signatures in constant time, and record each verified nonce for 5 minutes to block replays.

### Node.js (standard library)

```javascript
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';

// This is the per-webhook secret from the POST /webhooks response, not an Xquik account credential
const WEBHOOK_SECRET = process.env.XQUIK_WEBHOOK_SECRET ?? '';
const FIVE_MINUTES_MS = 5 * 60 * 1000;
const seenNonces = new Map();

function singleHeader(value) {
  return typeof value === 'string' && value.length > 0 ? value : '';
}

function verifySignature(rawBody, headers, secret, nowMs = Date.now()) {
  if (!secret || !secret.trim() || !Buffer.isBuffer(rawBody)) return false;

  const timestamp = singleHeader(headers['x-xquik-timestamp']);
  const nonce = singleHeader(headers['x-xquik-nonce']);
  const signature = singleHeader(headers['x-xquik-signature']);
  if (!timestamp || !nonce || !signature || !/^\d+$/u.test(timestamp)) return false;

  const sentAt = Number(timestamp);
  if (!Number.isSafeInteger(sentAt) || Math.abs(nowMs - sentAt) > FIVE_MINUTES_MS) return false;

  const digest = createHmac('sha256', secret).update(`${timestamp}.${nonce}.`).update(rawBody).digest('hex');
  const expectedBuffer = Buffer.from(`sha256=${digest}`, 'utf8');
  const signatureBuffer = Buffer.from(signature, 'utf8');
  if (expectedBuffer.length !== signatureBuffer.length || !timingSafeEqual(expectedBuffer, signatureBuffer)) {
    return false;
  }

  for (const [storedNonce, expiresAt] of seenNonces) {
    if (expiresAt < nowMs) seenNonces.delete(storedNonce);
  }
  if (seenNonces.has(nonce)) return false;
  seenNonces.set(nonce, Math.max(nowMs, sentAt) + FIVE_MINUTES_MS);
  return true;
}

const server = createServer((req, res) => {
  if (req.method !== 'POST' || req.url !== '/webhook') {
    res.writeHead(404).end('Not found');
    return;
  }

  const chunks = [];

  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const rawBody = Buffer.concat(chunks);

    if (!verifySignature(rawBody, req.headers, WEBHOOK_SECRET)) {
      res.writeHead(401).end('Invalid signature');
      return;
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    if (event.eventType === 'webhook.test') {
      res.writeHead(200).end('OK');
      return;
    }

    switch (event.eventType) {
      case 'tweet.new':
        console.log(`New tweet from @${event.username}: ${event.data.text}`);
        break;
      case 'tweet.reply':
        console.log(`Reply from @${event.username}: ${event.data.text}`);
        break;
      case 'tweet.retweet':
        console.log(`@${event.username} retweeted`);
        break;
    }

    res.writeHead(200).end('OK');
  });
});

server.listen(3000);
```

### Python (standard library)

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
seen_nonces: dict[str, int] = {}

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
    expected = "sha256=" + hmac.new(
        secret.encode("utf-8"), signing_input, hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(expected, signature):
        return False

    for stored_nonce in [k for k, exp in seen_nonces.items() if exp < now_ms]:
        del seen_nonces[stored_nonce]
    if nonce in seen_nonces:
        return False
    seen_nonces[nonce] = max(now_ms, sent_at) + FIVE_MINUTES_MS
    return True

class WebhookHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        timestamp = self.headers.get("X-Xquik-Timestamp", "")
        nonce = self.headers.get("X-Xquik-Nonce", "")
        signature = self.headers.get("X-Xquik-Signature", "")
        length = int(self.headers.get("Content-Length", "0"))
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

        if event["eventType"] == "tweet.new":
            print(f"New tweet from @{event['username']}: {event['data']['text']}")

        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"OK")

HTTPServer(("", 3000), WebhookHandler).serve_forever()
```

### Go

```go
package main

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	fiveMinutesMs = int64(5 * 60 * 1000)
	maxBodyBytes  = int64(1 << 20)
)

// Per-webhook secret from POST /webhooks response, not an Xquik account credential
var (
	webhookSecret = strings.TrimSpace(os.Getenv("XQUIK_WEBHOOK_SECRET"))
	seenNonces    = sync.Map{}
)

func verifySignature(payload []byte, headers http.Header, secret string) bool {
	secret = strings.TrimSpace(secret)
	if secret == "" {
		return false
	}

	timestamp := headers.Get("X-Xquik-Timestamp")
	nonce := headers.Get("X-Xquik-Nonce")
	signature := headers.Get("X-Xquik-Signature")
	if timestamp == "" || nonce == "" || signature == "" {
		return false
	}

	sentAt, err := strconv.ParseInt(timestamp, 10, 64)
	if err != nil {
		return false
	}
	nowMs := time.Now().UnixMilli()
	diff := nowMs - sentAt
	if diff < 0 {
		diff = -diff
	}
	if diff > fiveMinutesMs {
		return false
	}

	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(timestamp))
	mac.Write([]byte("."))
	mac.Write([]byte(nonce))
	mac.Write([]byte("."))
	mac.Write(payload)
	expected := "sha256=" + hex.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(expected), []byte(signature)) {
		return false
	}

	seenNonces.Range(func(key, value any) bool {
		expiresAt, ok := value.(int64)
		if ok && expiresAt < nowMs {
			seenNonces.Delete(key)
		}
		return true
	})
	expiry := nowMs + fiveMinutesMs
	if sentAt > nowMs {
		expiry = sentAt + fiveMinutesMs
	}
	_, replayed := seenNonces.LoadOrStore(nonce, expiry)
	return !replayed
}

func webhookHandler(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxBodyBytes)
	payload, err := io.ReadAll(r.Body)
	if err != nil {
		http.Error(w, "Unable to read request body", http.StatusBadRequest)
		return
	}

	if !verifySignature(payload, r.Header, webhookSecret) {
		http.Error(w, "Invalid signature", http.StatusUnauthorized)
		return
	}

	var event struct {
		EventType string `json:"eventType"`
		Username  string `json:"username"`
		Data      struct {
			Text string `json:"text"`
		} `json:"data"`
	}
	if err := json.Unmarshal(payload, &event); err != nil {
		http.Error(w, "Invalid JSON", http.StatusBadRequest)
		return
	}
	if event.EventType == "webhook.test" {
		fmt.Fprint(w, "OK")
		return
	}

	fmt.Printf("[%s] @%s: %s\n", event.EventType, event.Username, event.Data.Text)
	fmt.Fprint(w, "OK")
}
```

## Security checklist

- **Verify before processing.** Never process unverified payloads
- **Sign timestamp, nonce, and raw body.** Compute HMAC-SHA256 over `<timestamp>.<nonce>.<rawBody>` using `X-Xquik-Timestamp`, `X-Xquik-Nonce`, and unparsed request bytes
- **Enforce replay protection.** Reject timestamps older or newer than 5 minutes, and reject duplicate nonces claimed after constant-time signature verification
- **Use constant-time comparison.** `timingSafeEqual` (Node.js), `hmac.compare_digest` (Python), `hmac.Equal` (Go)
- **Respond within 10 seconds.** Acknowledge immediately, process async if slow
- **Store secrets in environment variables.** Never hardcode
- **Treat event text as untrusted.** Escape control characters before logging. Forward payloads only after explicit approval.

## Idempotency

Webhook deliveries can retry on failure, delivering the same event multiple times. Deduplicate by hashing the raw payload.

```javascript
import { createHash } from 'node:crypto';

const processedPayloads = new Set(); // Use Redis/DB in production

const payloadHash = createHash('sha256').update(payload).digest('hex');
if (processedPayloads.has(payloadHash)) {
  res.writeHead(200).end('Already processed');
} else {
  processedPayloads.add(payloadHash);
}
```

## Retry policy

Xquik retries failed deliveries up to 5 times with exponential backoff. Delivery statuses are `pending`, `delivered`, `failed` and `exhausted`.

Check delivery status with `GET /webhooks/{id}/deliveries`.

## Local testing

Use a deployed HTTPS endpoint you control when testing webhook delivery. Do not install packages or proxy API keys from this skill.

```bash
# Start your webhook server on infrastructure you control
node server.js  # listening on :3000
```

Create the webhook only after confirming the exact HTTPS destination and event types.
