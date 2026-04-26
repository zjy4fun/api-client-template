# API Client Template

A best-practice **Node.js + React + Vite + Axios** template for frontend/backend API error handling.

## What it demonstrates

- Shared, stable error code taxonomy
- Backend `AppError` and centralized Express error middleware
- Normalized API response shape
- Typed frontend `ApiError`
- Axios request/response interceptors
- Global `api-error` and `api-warning` browser events
- Toast-based UI feedback via `react-hot-toast`
- Local override support via `silent: true`
- Tests for backend error responses and frontend API-client behavior

## API response shape

Success:

```json
{
  "success": true,
  "code": "SUCCESS",
  "message": "OK",
  "data": {}
}
```

Business error:

```json
{
  "success": false,
  "code": "UNAUTHORIZED",
  "message": "Please login first",
  "severity": "error",
  "details": null,
  "requestId": "req-id"
}
```

Success with warning:

```json
{
  "success": true,
  "code": "QUOTA_LOW_WARNING",
  "message": "Your quota is running low",
  "severity": "warning",
  "data": {
    "remaining": 12
  }
}
```

## Install

```bash
npm install
cp .env.example .env
```

## Development

Run the Express API and Vite frontend together:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:3000/api/health

## Verification

```bash
npm test
npm run lint
npm run build
```

## Key files

```txt
server/src/errors/errorCodes.js
server/src/errors/AppError.js
server/src/middlewares/errorHandler.js
server/src/routes/userRoutes.js
src/api/errorCodes.ts
src/api/ApiError.ts
src/api/http.ts
src/api/userApi.ts
src/hooks/useApiErrorHandler.ts
```

## Design notes

Frontend logic should depend on stable `error.code`, not on mutable `error.message` copy. Most API failures are handled globally by the API client and UI event listeners, while pages can opt into local handling with `silent: true`.
