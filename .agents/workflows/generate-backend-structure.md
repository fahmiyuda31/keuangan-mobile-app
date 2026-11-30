Description
Aturan struktur backend Node.js + Express + Sequelize ORM — panduan untuk membuat fitur baru sesuai arsitektur yang sudah ada dan standar SOP.
Content
# Backend Structure Rules

Workflow ini berisi aturan lengkap struktur backend agar agent (atau developer) bisa membuat fitur baru dengan konsisten mengikuti arsitektur yang sudah ada di PT Ravelware Technology. File ini bisa dicopy ke repo lain sebagai template.

---

## 1. Arsitektur: Layered Architecture

Proyek ini menggunakan **Layered Architecture** dengan alur data:

```
Client -> Route -> Validation/Middleware -> Controller -> Service -> Repository -> Database
```

Setiap layer hanya boleh memanggil layer di bawahnya. **Tidak boleh skip layer.**
- **Router**: Menerima request HTTP, mendaftarkan middleware validasi dan autentikasi, memanggil controller.
- **Validation**: Menggunakan `express-validator` untuk memvalidasi request body/params/query.
- **Controller**: Menghandle response dan validasi error express, memanggil service layer.
- **Service**: Logika bisnis utama, validasi logika, pengolahan data. Tidak melakukan query langsung.
- **Repository**: Spesialis untuk query database menggunakan model Sequelize.
- **Model**: Abstraksi tabel database Sequelize.

---

## 2. Struktur Folder

```
├── src/
│   ├── app.js                # Inisialisasi Express app, middleware, dan routing global
│   ├── index.js              # Entry point: jalankan server
│   ├── config/               # Konfigurasi aplikasi/database
│   ├── controllers/          # Handler permintaan HTTP (kebab-case)
│   │   └── user.js
│   ├── services/             # Logika bisnis
│   │   └── user/
│   │       ├── create.js
│   │       ├── list.js
│   │       ├── update.js
│   │       └── index.js
│   ├── repositories/         # Akses database (kebab-case/snake-case file & folder)
│   │   └── user-repo/
│   │       └── index.js      # Kumpulan fungsi find, findAndCountAll, create, dll.
│   ├── routers/              # Rute API
│   │   └── user.js
│   ├── models/               # Model Sequelize (Singular, huruf kecil)
│   │   ├── index.js
│   │   └── user.js
│   ├── validations/          # Validasi request
│   │   └── user.js
│   ├── middlewares/          # Middleware Express
│   │   └── auth.js
│   ├── utils/                # Utility global (logger, response format)
│   ├── migrations/           # Skrip perubahan skema (harus untuk tiap tabel)
│   └── seeders/              # Data seeder awal
```

---

## 3. Naming Convention

| Objek | Aturan Penamaan | Contoh |
| --- | --- | --- |
| File (Controller/Router/Service) | **kebab-case** | `user-profile.js` |
| Method/Function | **camelCase** | `getUserById` |
| Folder Repository | **kebab-case** / **snake_case** | `user-repo`, `role-repo` |
| Variabel | **camelCase** | `userData` |
| Nama Model (Sequelize) | **Singular**, huruf kecil | `user` |
| Tabel Database | **Plural**, **snake_case** | `users`, `user_roles` |
| Kolom Database | **snake_case** | `created_at`, `role_id` |

---

## 4. Aturan Setiap Layer & Snippet Kode

### 4.1. Route Layer (`routers/`)
- Menggunakan `express.Router()`.
- Middleware dan validasi disisipkan sebelum controller.

```javascript
const express = require('express');
const router = new express.Router();
const { list, create } = require('../controllers/user');
const { createUserValidation, listUserValidation } = require('../validations/user');
const auth = require('../middlewares/auth');

router.get('/', auth, listUserValidation, list);
router.post('/create', auth, createUserValidation, create);

module.exports = router;
```

### 4.2. Validation Layer (`validations/`)
- Menggunakan `express-validator`.
- Pengecekan data unik bisa memanggil method repository.

```javascript
const { body, query } = require("express-validator");
const { findUser } = require("../repositories/user-repo");

exports.createUserValidation = [
    body("username")
        .notEmpty().withMessage("required")
        .isString().withMessage("must be a string")
        .custom(async (value) => {
            const isExistUser = await findUser({ username: value });
            if (isExistUser) throw new Error('already in use');
        }),
    body("email").isEmail().withMessage("not valid"),
];
```

### 4.3. Controller Layer (`controllers/`)
- Class statis dengan method `(req, res, next)`.
- **Wajib** memeriksa error validasi di awal.

```javascript
const { create, list } = require('../services/user');
const { validationResult } = require("express-validator");

class UserController {
    static create(req, res, next) {
        let errors = validationResult(req);
        if (errors.array().length > 0) {
            errors = errors.array().map(e => { e.message = e.msg; delete e.msg; return { ...e } });
            return res.status(400).json({ errors });
        }

        create(req)
        .then(result => res.status(201).json(result))
        .catch(error => next(error));
    }
}

module.exports = UserController;
```

### 4.4. Service Layer (`services/`)
- Dipecah menjadi beberapa file (e.g., `create.js`, `update.js`) untuk fungsi kompleks, atau digabung di `index.js` untuk fitur sederhana.
- Mengandung logika bisnis. Mengembalikan Promise berisi objek standar aplikasi.

```javascript
// services/user/create.js
const { createUser } = require('../../repositories/user-repo');
const bcrypt = require('bcryptjs');

const create = async (req) => {
    const payload = req.body;
    payload.password = bcrypt.hashSync(payload.password, 10);
    
    const newUser = await createUser(payload);
    return { message: "Success create user", data: newUser };
};

module.exports = create;
```

### 4.5. Repository Layer (`repositories/`)
- Berada dalam folder kebab-case/snake-case e.g., `user-repo/index.js`.
- Semua akses Sequelize DB diabstraksi di sini.

```javascript
// repositories/user-repo/index.js
const { user, role } = require('../../models');

const findUser = async (query) => {
    return user.findOne({
        where: query,
        raw: true,
        nest: true,
        include: [{ model: role, attributes: ['name'] }]
    });
};

const createUser = async (payload) => {
    return user.create(payload);
};

module.exports = { findUser, createUser };
```

---

## 5. Prosedur & Siklus Pengembangan
Mengikuti SOP PT Ravelware Technology:
1. **Requirement & Preparation**: Inisialisasi struktur repo, siapkan branch pribadi, setup env.
2. **Desain**: Siapkan desain DB (tabel plural, kolom singular snake_case), dan API Spec.
3. **Implementasi**: Tulis kode sesuai aturan layer (Routes -> Controller -> Service -> Repo -> Model). Gunakan log `winston`.
4. **Manajemen Database**: Perubahan database WAJIB menggunakan file `migrations`. Tidak boleh query DDL manual.
5. **Code Review & Integrasi**: PR wajib lulus SonarQube (Quality Gate).
6. **Testing & Deployment**: Perbaiki bug, gabungkan ke `main`, build artifact, deploy.
7. **Maintenance**: Auto-purge log dan kelola dokumentasi.
   - **Catatan Lokasi Log**: File log disimpan di luar repository di dalam folder `logs/` (selevel dengan folder project) dengan format rata (flat):
     ```
     logs/
     ├── all-YYYY-MM-DD.log
     ├── error-YYYY-MM-DD.log
     ├── exception.log
     └── rejections.log
     ```

---

## 6. Execution Rules
Ketika agent/developer membuat fitur baru:
1. Buat **Model** dan **Migration** (`sequelize db:migration:generate`).
2. Buat fungsi database di **Repository** (`repositories/[entity]-repo/`).
3. Buat file **Service** yang berisi logika dan memanggil repo.
4. Buat **Validation** (`validations/`).
5. Buat **Controller** yang mengecek validasi dan memanggil service.
6. Buat **Router** dan sambungkan dengan `routers/index.js`.
