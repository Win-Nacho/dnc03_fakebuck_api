# Get current user

ดึงข้อมูลของผู้ใช้ที่เป็นเจ้าของ access token ใช้ตรวจว่า token ยังใช้ได้ และใช้แสดงข้อมูลผู้ใช้หลัง login

| | |
|---|---|
| **Method** | `GET` |
| **Path** | `/auth/me` |
| **Authentication** | ต้องใช้ `Authorization: Bearer <accessToken>` |

> access token ได้จาก [login](./login.md) ไม่มีวิธีอื่นในการยืนยันตัวตนกับ endpoint นี้

## Request

ไม่มี request body และไม่มี query parameter ถ้าส่งมาจะถูกเพิกเฉย

### Headers

| Header | Required | ค่า |
|---|---|---|
| `Authorization` | ✅ | `Bearer <accessToken>` คำว่า `Bearer` ไม่สนตัวพิมพ์เล็กใหญ่ คั่นด้วยช่องว่างหนึ่งช่อง |

- ระบบอ่าน user id จาก claim `sub` ของ token แล้วดึงข้อมูลผู้ใช้จาก database **ทุกครั้ง** ข้อมูลที่ได้จึงเป็นค่าล่าสุดเสมอ ไม่ใช่ค่าตอนที่ออก token
- ถ้าบัญชีถูกลบไปหลังออก token จะได้ `401` (`INVALID_TOKEN`) ไม่ใช่ `404`

### ตัวอย่าง

```bash
curl http://localhost:8000/auth/me \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

## Responses

| Status | ความหมาย |
|---|---|
| [`200 OK`](#200-ok) | token ใช้ได้ ได้ข้อมูลผู้ใช้ |
| [`401 Unauthorized`](#401-unauthorized) | `UNAUTHENTICATED`: ไม่ได้ส่ง token หรือ header ผิดรูปแบบ<br>`INVALID_TOKEN`: token ปลอม ถูกแก้ไข หรือบัญชีไม่มีอยู่แล้ว<br>`TOKEN_EXPIRED`: token หมดอายุ |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_ERROR`: เกิดข้อผิดพลาดที่ฝั่ง server |

response ที่สำเร็จอยู่ใน key `data` ส่วน error อยู่ใน key `error` (ดู [รูปแบบ error](#รูปแบบ-error))

ทุก response ของ endpoint นี้มี header `Cache-Control: no-store` เพราะเป็นข้อมูลส่วนตัวของผู้ใช้ ห้าม proxy หรือ browser เก็บ cache

### 200 OK

token ใช้ได้ ข้อมูลผู้ใช้อยู่ใน key `data` รูปแบบเดียวกับ `data` ใน [response ของ register](./register.md#201-created) และ `data.user` ใน [response ของ login](./login.md#200-ok) โดยไม่มีรหัสผ่านหรือ hash ของรหัสผ่าน

```json
{
  "data": {
    "id": "01a23012-fcfb-707f-93e0-138f642ad403",
    "email": "user@example.com",
    "displayName": "Test User",
    "bio": null,
    "profileImageUrl": null,
    "coverImageUrl": null,
    "createdAt": "2026-12-01T05:28:00.508Z",
    "updatedAt": "2026-12-01T05:28:00.508Z"
  }
}
```

| Field | Type | หมายเหตุ |
|---|---|---|
| `data.id` | string (UUID v7) | ตรงกับ claim `sub` ของ token |
| `data.email` | string | เป็นตัวพิมพ์เล็กเสมอ |
| `data.displayName` | string \| null | |
| `data.bio` | string \| null | |
| `data.profileImageUrl` | string \| null | |
| `data.coverImageUrl` | string \| null | |
| `data.createdAt` | string (ISO 8601, UTC) | |
| `data.updatedAt` | string (ISO 8601, UTC) | |

## รูปแบบ error

error ทุกตัวอยู่ใน key `error` และมีรูปแบบเดียวกันหมด:

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Access token is invalid"
  }
}
```

| Field | Type | หมายเหตุ |
|---|---|---|
| `error.code` | string | รหัส error ที่ไม่เปลี่ยน ใช้เขียน `if` หรือใช้เป็น key แปลภาษา |
| `error.message` | string | ข้อความภาษาอังกฤษสำหรับ debug อาจเปลี่ยนได้ **ไม่ควร**ใช้เขียนเงื่อนไข |

endpoint นี้ไม่มี error ที่มี `details`

### 401 Unauthorized

ทุก error ในกลุ่มนี้แปลว่า "ต้อง login ใหม่" ฝั่ง client ควรลบ token ที่เก็บไว้แล้วพาผู้ใช้ไปหน้า login ใช้ `code` เลือกข้อความที่จะแสดงได้ ไม่มี `details`

response มี header `WWW-Authenticate: Bearer` ตามมาตรฐาน [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750#section-3)

> error code ทั้งสามตัวนี้จะใช้กับทุก endpoint ที่ต้อง login ในอนาคตด้วย ไม่ใช่แค่ `/auth/me`

#### `UNAUTHENTICATED`

ไม่ได้ส่ง token มา

```json
{
  "error": {
    "code": "UNAUTHENTICATED",
    "message": "Authentication required"
  }
}
```

กรณีที่อาจเจอ:

| สาเหตุ | ตัวอย่าง header |
|---|---|
| ไม่มี header `Authorization` | — |
| ไม่ได้ขึ้นต้นด้วย `Bearer` | `Authorization: Basic dXNlcjpwYXNz` |
| มีคำว่า `Bearer` แต่ไม่มี token | `Authorization: Bearer` |

#### `INVALID_TOKEN`

ส่ง token มาแต่ใช้ไม่ได้ ได้ error เดียวกันทุกกรณีข้างล่าง เพื่อไม่บอกใบ้ว่า token ผิดตรงไหน

```json
{
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Access token is invalid"
  }
}
```

กรณีที่อาจเจอ:

| สาเหตุ |
|---|
| token ไม่ใช่ JWT (แยกเป็น 3 ส่วนด้วย `.` ไม่ได้ หรือ decode ไม่ได้) |
| ลายเซ็นไม่ตรง เช่น token ถูกแก้ไข หรือเซ็นด้วย secret อื่น |
| algorithm ไม่ใช่ `HS256` (รวมถึง `none`) |
| ไม่มี claim `sub` |
| ไม่มีผู้ใช้ที่ `id` ตรงกับ `sub` เช่น บัญชีถูกลบไปแล้ว |

#### `TOKEN_EXPIRED`

token ถูกต้องแต่เลยเวลา `exp` แล้ว (อายุดูได้จาก `expiresIn` ตอน [login](./login.md#200-ok))

```json
{
  "error": {
    "code": "TOKEN_EXPIRED",
    "message": "Access token has expired"
  }
}
```

แยกออกจาก `INVALID_TOKEN` เพื่อให้ client แสดงข้อความอย่าง "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่" ได้ ระบบจะตอบ `TOKEN_EXPIRED` ก็ต่อเมื่อลายเซ็นถูกต้องแล้วเท่านั้น token ปลอมที่หมดอายุจะได้ `INVALID_TOKEN`

### 500 Internal Server Error

#### `INTERNAL_ERROR`

เกิดข้อผิดพลาดที่ server เช่น เชื่อมต่อ database ไม่ได้ ควรลองใหม่ภายหลัง `message` เป็นข้อความเดียวกันทุกครั้ง ไม่มีรายละเอียดภายในของ server

```json
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Internal server error"
  }
}
```
