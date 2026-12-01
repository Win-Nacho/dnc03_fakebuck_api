# Login

เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน แล้วรับ access token (JWT) กลับไป

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/auth/login` |
| **Content-Type** | `application/json` |
| **Authentication** | ไม่ต้องใช้ |

> ยังไม่มีบัญชีต้องเรียก [register](./register.md) ก่อน endpoint นี้ไม่สร้างบัญชีให้

## Request body

| Field | Type | Required | กฎ |
|---|---|---|---|
| `email` | string | ✅ | ต้องเป็นอีเมลที่ถูกรูปแบบ ระบบจะตัดช่องว่างหัวท้ายและแปลงเป็นตัวพิมพ์เล็กก่อนค้นหา |
| `password` | string | ✅ | 8–128 ตัวอักษร ใช้ได้เฉพาะ `A-Z` `a-z` `0-9` และอักขระพิเศษ `*` `_` `!` ห้ามมีช่องว่าง |

- กฎของทั้งสอง field เหมือนกับตอน [register](./register.md#request-body)
- ห้ามส่ง field อื่นนอกจากที่อยู่ในตาราง ถ้าส่งมาจะได้ `400` (`unrecognized_keys`) รวมถึง `displayName` ด้วย
- อีเมลเทียบแบบไม่สนตัวพิมพ์เล็กใหญ่ `User@Example.com` กับ `user@example.com` นับเป็นบัญชีเดียวกัน
- รหัสผ่านเทียบแบบตรงตัว ตัวพิมพ์เล็กใหญ่มีผล

### ตัวอย่าง

```json
{
  "email": "user@example.com",
  "password": "supersecret123"
}
```

```bash
curl -X POST http://localhost:8000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"supersecret123"}'
```

## Responses

| Status | ความหมาย |
|---|---|
| [`200 OK`](#200-ok) | เข้าสู่ระบบสำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_FAILED`: body ไม่ผ่านการตรวจสอบ<br>`INVALID_JSON`: body ไม่ใช่ JSON ที่ถูกต้อง |
| [`401 Unauthorized`](#401-unauthorized) | `INVALID_CREDENTIALS`: อีเมลหรือรหัสผ่านไม่ถูกต้อง |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_ERROR`: เกิดข้อผิดพลาดที่ฝั่ง server |

response ที่สำเร็จอยู่ใน key `data` ส่วน error อยู่ใน key `error` (ดู [รูปแบบ error](#รูปแบบ-error))

### 200 OK

เข้าสู่ระบบสำเร็จ ได้ access token พร้อมข้อมูลผู้ใช้ โดยไม่มีรหัสผ่านหรือ hash ของรหัสผ่าน

```json
{
  "data": {
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMWEyMzAxMi1mY2ZiLTcwN2YtOTNlMC0xMzhmNjQyYWQ0MDMifQ.signature",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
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
}
```

| Field | Type | หมายเหตุ |
|---|---|---|
| `data.accessToken` | string (JWT) | ส่งกลับมาใน header `Authorization: Bearer <accessToken>` เวลาเรียก endpoint ที่ต้อง login ฝั่ง client ไม่ควรอ่านหรือพึ่งข้อมูลข้างใน token |
| `data.tokenType` | string | เป็น `"Bearer"` เสมอ |
| `data.expiresIn` | number | อายุของ token เป็นวินาทีนับจากตอนที่ออก token หมดอายุแล้วต้อง login ใหม่ |
| `data.user` | object | ข้อมูลผู้ใช้ รูปแบบเดียวกับ `data` ใน [response ของ register](./register.md#201-created) |
| `data.user.id` | string (UUID v7) | |
| `data.user.email` | string | เป็นตัวพิมพ์เล็กเสมอ |
| `data.user.displayName` | string \| null | |
| `data.user.bio` | string \| null | |
| `data.user.profileImageUrl` | string \| null | |
| `data.user.coverImageUrl` | string \| null | |
| `data.user.createdAt` | string (ISO 8601, UTC) | |
| `data.user.updatedAt` | string (ISO 8601, UTC) | |

ตัวอย่างการใช้ token:

```bash
curl http://localhost:8000/<endpoint-ที่ต้อง-login> \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
```

## รูปแบบ error

error ทุกตัวอยู่ใน key `error` และมีรูปแบบเดียวกันหมด:

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request validation failed",
    "details": []
  }
}
```

| Field | Type | หมายเหตุ |
|---|---|---|
| `error.code` | string | รหัส error ที่ไม่เปลี่ยน ใช้เขียน `if` หรือใช้เป็น key แปลภาษา |
| `error.message` | string | ข้อความภาษาอังกฤษสำหรับ debug อาจเปลี่ยนได้ **ไม่ควร**ใช้เขียนเงื่อนไข |
| `error.details` | array | มีเฉพาะบาง error เช่น `VALIDATION_FAILED` |

### `error.details`

| Field | Type | หมายเหตุ |
|---|---|---|
| `field` | string \| null | path ของค่าที่ผิด เช่น `email` ถ้าเป็นค่าที่ซ้อนอยู่จะคั่นด้วย `.` เช่น `items.0.name` ถ้าเป็น `null` แปลว่า body ทั้งก้อนผิด |
| `code` | string | ชนิดของความผิดพลาด เช่น `invalid_format`, `too_small`, `too_big`, `invalid_type`, `unrecognized_keys` |
| `message` | string | ข้อความภาษาอังกฤษสำหรับ debug |

field เดียวอาจมีหลาย entry ได้ เวลาแสดงใต้ช่อง input ให้จัดกลุ่มตาม `field`

### 400 Bad Request

#### `VALIDATION_FAILED`

body ไม่ผ่านการตรวจสอบ `details` จะรวมทุกข้อที่ผิดไว้ในครั้งเดียว

```json
{
  "error": {
    "code": "VALIDATION_FAILED",
    "message": "Request validation failed",
    "details": [
      { "field": "email", "code": "invalid_format", "message": "Email must be a valid email address" },
      { "field": "password", "code": "too_small", "message": "Password must be at least 8 characters" },
      { "field": "rememberMe", "code": "unrecognized_keys", "message": "Unrecognized key: \"rememberMe\"" }
    ]
  }
}
```

กรณีที่อาจเจอ:

| สาเหตุ | `field` | `code` | `message` |
|---|---|---|---|
| ไม่ได้ส่ง `email` หรือส่ง type ผิด | `email` | `invalid_type` | Email is required and must be a string |
| อีเมลผิดรูปแบบ | `email` | `invalid_format` | Email must be a valid email address |
| ไม่ได้ส่ง `password` หรือส่ง type ผิด | `password` | `invalid_type` | Password is required and must be a string |
| รหัสผ่านสั้นกว่า 8 ตัวอักษร | `password` | `too_small` | Password must be at least 8 characters |
| รหัสผ่านยาวกว่า 128 ตัวอักษร | `password` | `too_big` | Password must be at most 128 characters |
| รหัสผ่านมีตัวอักษรที่ไม่อนุญาต เช่น ช่องว่าง `#` `@` หรือภาษาไทย | `password` | `invalid_format` | Password may only contain letters, digits, and the special characters * _ ! |
| ส่ง field ที่ไม่มีในตาราง request body | ชื่อ field นั้น | `unrecognized_keys` | Unrecognized key: "&lt;ชื่อ field&gt;" |
| ไม่ได้ส่ง body มาเลย | `null` | `invalid_type` | Request body is required |
| body ไม่ใช่ JSON object เช่น ส่ง array มา | `null` | `invalid_type` | Request body must be a JSON object |

`message` ไว้ใช้ debug เท่านั้น อาจเปลี่ยนได้ ให้เขียนเงื่อนไขด้วย `field` และ `code`

รหัสผ่านค่าเดียวอาจได้หลาย entry พร้อมกัน เช่น `"a b"` จะได้ทั้ง `too_small` และ `invalid_format`

> `VALIDATION_FAILED` แปลว่า body ผิดรูปแบบ ไม่ได้บอกว่าบัญชีนี้มีอยู่หรือไม่ ระบบจะเช็กอีเมลและรหัสผ่านกับ database ก็ต่อเมื่อ body ผ่านการตรวจสอบแล้วเท่านั้น

#### `INVALID_JSON`

body ไม่ใช่ JSON ที่ถูกต้อง เช่น วงเล็บไม่ครบ ใช้ single quote หรือส่ง `null` มาทั้งก้อน กรณีนี้ไม่มี `details`

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Request body is not valid JSON"
  }
}
```

> ถ้าไม่ส่ง body มาเลย จะไม่ได้ `INVALID_JSON` แต่จะได้ `VALIDATION_FAILED` ที่มี `field: null`, `code: invalid_type` แทน

### 401 Unauthorized

#### `INVALID_CREDENTIALS`

อีเมลหรือรหัสผ่านไม่ถูกต้อง ได้ error เดียวกันทั้งกรณีที่ไม่มีบัญชีที่ใช้อีเมลนี้ และกรณีที่รหัสผ่านผิด เพื่อไม่ให้รู้ว่าอีเมลไหนมีบัญชีอยู่ ไม่มี `details`

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

ฝั่ง client ควรแสดงข้อความรวมๆ เช่น "อีเมลหรือรหัสผ่านไม่ถูกต้อง" ไม่ควรแสดงใต้ช่อง input ช่องใดช่องหนึ่ง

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
