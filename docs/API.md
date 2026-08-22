# Dayflow HRMS — API Reference Documentation

**Base URL:** `/api/v1`

---

## Response Structure Standard

### Success Response Format (HTTP 200/201)
```json
{
  "success": true,
  "message": "Operation successful description",
  "data": {}
}
```

### Error Response Format (HTTP 4xx / 5xx)
```json
{
  "success": false,
  "message": "Human readable error summary",
  "error": {
    "code": "ERROR_CODE_STRING",
    "details": {}
  }
}
```

---

## System Endpoints

### 1. Health Check
* **URL:** `/api/v1/health`
* **Method:** `GET`
* **Auth Required:** None
* **Description:** Check API system status and database connection health.
* **Success Response (200 OK):**
  ```json
  {
    "success": true,
    "message": "Dayflow API is running smoothly",
    "data": {
      "status": "online",
      "database": "healthy",
      "api_version": "v1"
    }
  }
  ```
