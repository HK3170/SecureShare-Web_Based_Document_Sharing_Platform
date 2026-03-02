# 🔐 SecureShare

**Secure Web-Based Document Sharing Platform with Expiring Access Tokens**

MSc Computer Science Final Project · Ravensbourne University London · Harsh Kanani

---

## Overview

SecureShare replaces permanent, never-expiring file links with time-limited, view-limited, AES-256-GCM encrypted access tokens. Unlike Google Drive or Dropbox, every share has a guaranteed expiry, optional view count limits, instant revocation, and a complete audit trail.

## Tech Stack

- **Backend:** Node.js + Express.js
- **Database:** MongoDB Atlas (Mongoose ODM)
- **File Storage:** AWS S3 (encrypted)
- **Encryption:** AES-256-GCM (crypto built-in)
- **Views:** EJS templates + Bootstrap 5
- **Security:** Helmet, express-rate-limit, bcryptjs
- **Jobs:** node-cron for auto-deletion

## Features

- ✅ Expiring tokens (time-based and view-count-based)
- ✅ AES-256-GCM file encryption at rest
- ✅ HTTPS encryption in transit
- ✅ Instant revocation
- ✅ Optional password protection
- ✅ Optional IP address binding
- ✅ Full audit trail (GDPR-compliant IP hashing)
- ✅ Auto-deletion of expired shares via cron
- ✅ Rate limiting on all sensitive endpoints
- ✅ OWASP + STRIDE threat model applied

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (free tier)
- AWS S3 bucket (free tier)

### Setup

```bash
# 1. Clone and install
git clone <your-repo-url>
cd secureshare
npm install

# 2. Create .env file
cp .env.example .env
# Edit .env with your MongoDB URI, AWS credentials, and keys

# 3. Generate your MASTER_KEY and SESSION_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# 4. Start development server
npm run dev

# 5. Open browser
open http://localhost:3000
```

### Run Tests
```bash
npm test
```

## Environment Variables

See `.env.example` for all required variables.

## Architecture

```
Browser → Express (Node.js) → MongoDB Atlas (metadata)
                            → AWS S3 (encrypted files)
```

## Security

- Passwords: bcrypt (12 salt rounds)
- Tokens: 256-bit cryptographically random hex
- Files: AES-256-GCM with unique DEK per file
- IPs in audit log: SHA-256 hashed (GDPR)
- HTTP headers: Helmet.js
- Rate limits: 5 logins/min, 20 uploads/hour, 20 accesses/min
