# Register

สร้างบัญชีผู้ใช้ใหม่ด้วยอีเมลและรหัสผ่าน

| | |
|---|---|
| **Method** | `POST` |
| **Path** | `/auth/register` |
| **Content-Type** | `application/json` |
| **Authentication** | ไม่ต้องใช้ |

> endpoint นี้สร้างบัญชีอย่างเดียว ไม่ได้ออก access token ให้ ถ้าจะเข้าสู่ระบบต้องเรียก endpoint login แยกต่างหาก

## Request body

| Field | Type | Required | กฎ |
|---|---|---|---|
| `email` | string | ✅ | ต้องเป็นอีเมลที่ถูกรูปแบบ ระบบจะตัดช่องว่างหัวท้ายและแปลงเป็นตัวพิมพ์เล็กก่อนบันทึก |
| `password` | string | ✅ | 8–128 ตัวอักษร ใช้ได้เฉพาะ `A-Z` `a-z` `0-9` และอักขระพิเศษ `*` `_` `!` ห้ามมีช่องว่าง |
| `displayName` | string | ❌ | 1–50 ตัวอักษร หลังตัดช่องว่างหัวท้าย ถ้าไม่ส่งจะบันทึกเป็น `null` |

- ห้ามส่ง field อื่นนอกจากที่อยู่ในตาราง ถ้าส่งมาจะได้ `400` (`unrecognized_keys`)
- อีเมลเทียบแบบไม่สนตัวพิมพ์เล็กใหญ่ `User@Example.com` กับ `user@example.com` นับเป็นอีเมลเดียวกัน

### ตัวอย่าง

```json
{
  "email": "user@example.com",
  "password": "supersecret123",
  "displayName": "Test User"
}
```

```bash
curl -X POST http://localhost:8000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"supersecret123","displayName":"Test User"}'
```

## Responses

| Status | ความหมาย |
|---|---|
| [`201 Created`](#201-created) | สร้างบัญชีสำเร็จ |
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_FAILED`: body ไม่ผ่านการตรวจสอบ<br>`INVALID_JSON`: body ไม่ใช่ JSON ที่ถูกต้อง |
| [`409 Conflict`](#409-conflict) | `EMAIL_ALREADY_REGISTERED`: อีเมลนี้มีผู้ใช้แล้ว |
| [`500 Internal Server Error`](#500-internal-server-error) | `INTERNAL_ERROR`: เกิดข้อผิดพลาดที่ฝั่ง server |

response ที่สำเร็จอยู่ใน key `data` ส่วน error อยู่ใน key `error` (ดู [รูปแบบ error](#รูปแบบ-error))

### 201 Created

สร้างบัญชีสำเร็จ ข้อมูลผู้ใช้อยู่ใน key `data` โดยไม่มีรหัสผ่านหรือ hash ของรหัสผ่าน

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
| `data.id` | string (UUID v7) | |
| `data.email` | string | เป็นตัวพิมพ์เล็กเสมอ |
| `data.displayName` | string \| null | |
| `data.bio` | string \| null | ตอนสมัครเป็น `null` เสมอ |
| `data.profileImageUrl` | string \| null | ตอนสมัครเป็น `null` เสมอ |
| `data.coverImageUrl` | string \| null | ตอนสมัครเป็น `null` เสมอ |
| `data.createdAt` | string (ISO 8601, UTC) | |
| `data.updatedAt` | string (ISO 8601, UTC) | |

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
      { "field": "isAdmin", "code": "unrecognized_keys", "message": "Unrecognized key: \"isAdmin\"" }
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
| `displayName` ไม่ใช่ string | `displayName` | `invalid_type` | Display name must be a string |
| `displayName` ว่างหลังตัดช่องว่างหัวท้าย | `displayName` | `too_small` | Display name must not be empty |
| `displayName` ยาวกว่า 50 ตัวอักษร | `displayName` | `too_big` | Display name must be at most 50 characters |
| ส่ง field ที่ไม่มีในตาราง request body | ชื่อ field นั้น | `unrecognized_keys` | Unrecognized key: "&lt;ชื่อ field&gt;" |
| ไม่ได้ส่ง body มาเลย | `null` | `invalid_type` | Request body is required |
| body ไม่ใช่ JSON object เช่น ส่ง array มา | `null` | `invalid_type` | Request body must be a JSON object |

`message` ไว้ใช้ debug เท่านั้น อาจเปลี่ยนได้ ให้เขียนเงื่อนไขด้วย `field` และ `code`

รหัสผ่านค่าเดียวอาจได้หลาย entry พร้อมกัน เช่น `"a b"` จะได้ทั้ง `too_small` และ `invalid_format`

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

### 409 Conflict

#### `EMAIL_ALREADY_REGISTERED`

มีบัญชีที่ใช้อีเมลนี้แล้ว ซึ่งรวมกรณีที่ตัวพิมพ์เล็กใหญ่ต่างกันด้วย

```json
{
  "error": {
    "code": "EMAIL_ALREADY_REGISTERED",
    "message": "Email is already registered"
  }
}
```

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
