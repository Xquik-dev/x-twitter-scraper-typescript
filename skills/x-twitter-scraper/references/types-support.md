# Xquik TypeScript types for support

```typescript
interface SupportReceipt {
  publicId: string;
  attachments: Array<{
    publicId: string;
    status: 'pending' | 'ready' | 'failed';
  }>;
}

interface SupportTicket {
  publicId: string;
  subject: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  messageCount: number;
  createdAt: string;
  updatedAt: string;
}

interface SupportMessage {
  body: string;
  sender: 'user' | 'support' | 'system';
  createdAt: string;
  attachments: Array<{
    publicId: string;
    filename: string;
    kind: 'image' | 'video';
    contentType: string;
    sizeBytes: number;
    status: 'pending' | 'ready' | 'failed';
    url: string;
  }>;
}

interface CreateTicketRequest {
  subject: string;
  body?: string;
  'Idempotency-Key'?: string; // Generate 1 random UUID v4 per ticket or reply; reuse only on identical retries.
}
```
