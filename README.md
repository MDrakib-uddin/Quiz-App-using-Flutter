# Quiz App (কুইজ অ্যাপ)

A full-stack quiz platform featuring a **Flutter** student application (Bengali UI) and a **Next.js + Prisma + PostgreSQL** admin panel and REST API backend.

---

## Features

### Student App (Flutter)
- **Authentication**: Register and sign in using email or phone number and password (JWT persisted locally via `shared_preferences`).
- **Subject Selection**: Browse available subjects along with the number of questions in each subject.
- **Interactive Quiz**:
  - Questions are shuffled server-side on each fetch, and options (`A`–`D`) are shuffled client-side.
  - Linear progress bar and question counter (`প্রশ্ন X / N`).
- **Instant Results & Review**:
  - Score and percentage summary card with performance feedback.
  - Full question-by-question answer review highlighting your selected option and the correct answer.

### Admin Panel & Backend (Next.js)
- **Protected Admin Portal**: Cookie-based JWT authentication (`jose`) using credentials configured in environment variables.
- **Dashboard**: Overview cards for total Students, Subjects, Questions, and Attempts, average score per attempt, and a Recent Attempts table.
- **Subjects Management**: Create and delete subjects while viewing question and attempt counts per subject.
- **Question Bank**: Filter by subject, add 4-option multiple-choice questions with a designated correct answer, and delete questions.
- **Users Directory**: View registered students, email/phone contact info, join date, attempt counts, and last quiz taken.
- **Attempts Log**: Inspect all student quiz submissions with scores, percentage badges, and timestamps.
- **Seed Data**: Built-in Prisma seed script (`admin/prisma/seed.ts`) with 30 Bengali General Knowledge (`বাংলা সাধারণ জ্ঞান`) questions.

---

## Screenshots

### Student App (Flutter)

<table>
  <tr>
    <td align="center">
      <strong>Login</strong><br />
      <img src="screensort/student_login.png" alt="Student Login" width="240" />
    </td>
    <td align="center">
      <strong>Register</strong><br />
      <img src="screensort/student_register.png" alt="Student Register" width="240" />
    </td>
    <td align="center">
      <strong>Select Subject</strong><br />
      <img src="screensort/student_select_subject.png" alt="Select Subject" width="240" />
    </td>
  </tr>
  <tr>
    <td align="center">
      <strong>Quiz Question</strong><br />
      <img src="screensort/student_qestion.png" alt="Quiz Question" width="240" />
    </td>
    <td align="center">
      <strong>Result & Answer Review</strong><br />
      <img src="screensort/student_result.png" alt="Quiz Result" width="240" />
    </td>
    <td></td>
  </tr>
</table>

### Admin Panel (Next.js)

| Admin Login | Dashboard |
| :---: | :---: |
| <img src="screensort/admin_login.png" alt="Admin Login" width="420" /> | <img src="screensort/admin_dashboard.png" alt="Admin Dashboard" width="420" /> |

| Subjects Management | Question Management |
| :---: | :---: |
| <img src="screensort/admin_subandquestion.png" alt="Subjects Management" width="420" /> | <img src="screensort/admin_addquestion.png" alt="Question Management" width="420" /> |

| Users Directory | Attempts Log |
| :---: | :---: |
| <img src="screensort/admin_userview.png" alt="Users Directory" width="420" /> | <img src="screensort/admin_attemptview.png" alt="Attempts Log" width="420" /> |

---

## Tech Stack

- **Mobile / Client**: Flutter (`http`, `shared_preferences`, Material 3)
- **Web Admin & API**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Lucide Icons
- **Database & ORM**: PostgreSQL, Prisma 7 (`@prisma/client`, `@prisma/adapter-pg`)
- **Auth & Security**: `jose` (HS256 JWTs), `bcryptjs` (password hashing)

---

## Project Structure

```text
.
├── lib/
│   └── main.dart                 # Flutter student app (API client, auth, subjects, quiz, results)
├── admin/
│   ├── app/
│   │   ├── (panel)/              # Protected admin panel pages (dashboard, subjects, questions, users, attempts)
│   │   ├── api/                  # REST API routes for the Flutter client
│   │   └── login/                # Admin login page
│   ├── components/               # Admin UI components
│   ├── lib/                      # Auth helpers and Prisma client
│   └── prisma/
│       ├── schema.prisma         # PostgreSQL schema (Student, Subject, Question, Attempt)
│       ├── migrations/           # Prisma migrations
│       └── seed.ts               # Seed script with 30 Bengali GK questions
├── screensort/                   # Application screenshots
└── pubspec.yaml                  # Flutter dependencies
```

---

## Getting Started

### Prerequisites
- [Flutter SDK](https://docs.flutter.dev/get-started/install) (Dart `^3.13.7`)
- [Node.js](https://nodejs.org/) (v20+) and `npm`
- [PostgreSQL](https://www.postgresql.org/) database

### 1. Setup Admin Panel & Backend API

1. Navigate to the `admin` directory and install dependencies:
   ```bash
   cd admin
   npm install
   ```

2. Create `admin/.env` with your PostgreSQL connection string, JWT secret, and admin login credentials:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/quiz_app"
   AUTH_SECRET="replace-with-a-long-random-secret"
   ADMIN_EMAIL="admin@example.com"
   ADMIN_PASSWORD="your-strong-password"
   ```

3. Run database migrations and seed initial questions:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```
   - Admin Panel: `http://localhost:3000/login`
   - Student API Base: `http://localhost:3000/api`

### 2. Run the Flutter Student App

1. From the repository root, install Flutter packages:
   ```bash
   flutter pub get
   ```

2. Run the app:
   ```bash
   flutter run
   ```
   > **Note:** In `lib/main.dart`, `apiBase` automatically uses `http://10.0.2.2:3000` on Android (for the Android emulator) and `http://localhost:3000` on other platforms. Update `apiBase` if testing on a physical device over your local network.

---

## REST API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a student with name, email/phone, and password |
| `POST` | `/api/auth/login` | Public | Authenticate student and return a 7-day JWT |
| `GET` | `/api/subjects` | Student Bearer JWT | List all subjects with question counts |
| `GET` | `/api/subjects/:id/quiz` | Student Bearer JWT | Fetch shuffled questions (without `correctIndex`) |
| `POST` | `/api/attempts` | Student Bearer JWT | Grade submitted answers, store attempt, and return results |
