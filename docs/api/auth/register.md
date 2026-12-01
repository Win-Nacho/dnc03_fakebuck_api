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
| `password` | string | ✅ | 8–128 ตัวอักษร |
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
| [`400 Bad Request`](#400-bad-request) | `VALIDATION_FAILED`: body ไม่ผ่านการตรวจสอบ<br>`BAD_REQUEST`: body ไม่ใช่ JSON ที่ถูกต้อง |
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
      { "field": "email", "code": "invalid_format", "message": "Invalid email address" },
      { "field": "password", "code": "too_small", "message": "Too small: expected string to have >=8 characters" },
      { "field": "isAdmin", "code": "unrecognized_keys", "message": "Unrecognized key: \"isAdmin\"" }
    ]
  }
}
```

กรณีที่อาจเจอ:

| สาเหตุ | `field` | `code` |
|---|---|---|
| ไม่ได้ส่ง `email` หรือ `password` | `email` / `password` | `invalid_type` |
| ส่ง type ผิด เช่น ส่ง number มาแทน string | ชื่อ field นั้น | `invalid_type` |
| อีเมลผิดรูปแบบ | `email` | `invalid_format` |
| รหัสผ่านสั้นกว่า 8 ตัวอักษร | `password` | `too_small` |
| รหัสผ่านยาวกว่า 128 ตัวอักษร | `password` | `too_big` |
| `displayName` ว่างหลังตัดช่องว่างหัวท้าย | `displayName` | `too_small` |
| `displayName` ยาวกว่า 50 ตัวอักษร | `displayName` | `too_big` |
| ส่ง field ที่ไม่มีในตาราง request body | ชื่อ field นั้น | `unrecognized_keys` |
| body ไม่ใช่ JSON object เช่น ส่ง array มา | `null` | `invalid_type` |

#### `BAD_REQUEST`

body ไม่ใช่ JSON ที่ถูกต้อง เช่น วงเล็บไม่ครบ กรณีนี้ไม่มี `details`

```json
{
  "error": {
    "code": "BAD_REQUEST",
    "message": "Unexpected end of JSON input"
  }
}
```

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
