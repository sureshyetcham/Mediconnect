# MediConnect

**A full-stack patient and appointment management platform with an AI-assisted symptom checker.**

Patients find doctors and book appointments, doctors manage their availability and consultation records, and every access to patient data is logged. Built with React, Django REST Framework and PostgreSQL, and deployed on Render.

**Live demo:** https://mediconnect-ysdq.onrender.com
**API documentation:** https://mediconnect-ysdq.onrender.com/api/docs/

> The free hosting plan sleeps when idle, so the first request can take about a minute to wake up.

> **Demo project:** MediConnect uses sample data for learning and portfolio purposes. It is not a medical product. Please do not enter real patient information.

---

## Screenshots

| Login | Patient dashboard |
|---|---|
| ![Login](docs/screenshots/login.png) | ![Patient dashboard](docs/screenshots/patient-dashboard.png) |

| AI symptom checker | Doctor availability |
|---|---|
| ![Symptom checker](docs/screenshots/symptom-checker.png) | ![Availability](docs/screenshots/availability.png) |

---
| Admin login |
|---|
| ![Admin login](docs/screenshots/admin-login.png) |

| Admin panel |
|---|
| ![Admin panel](docs/screenshots/admin-panel.png) |

---

## Features

**Patients**
- Register, sign in, and manage a personal profile with a unique patient code
- Search doctors by specialization, hospital and city
- Describe symptoms and get a suggested specialist from the AI symptom checker
- Book and cancel appointments within a doctor's available time slots
- View medical records (consultations) and prescriptions
- See an access log of who viewed their records

**Doctors**
- Manage a professional profile (specializations, hospital, experience, consultation fee)
- Set weekly availability windows and slot lengths
- View appointments and record consultations and prescriptions for their patients

**Administrators**
- Manage users, hospitals, specializations, appointments and access logs through the Django admin panel

**Security**
- JWT authentication (access and refresh tokens)
- Role-based permissions for patients, doctors and admins
- A doctor can view or add a patient's records only after an appointment exists between them
- Audit trail of record access

---

## AI symptom checker

The checker reads a patient's free-text symptoms and suggests which type of doctor to see.

1. **Pandas** loads a labelled dataset of symptom descriptions and specializations (`backend/triage/symptoms.csv`).
2. **Scikit-learn** converts the text with TF-IDF and trains a Logistic Regression classifier.
3. A Django REST endpoint (`POST /api/triage/`) returns the predicted specialization, and the React app filters the doctor list to match.
4. A simple keyword rule shows an emergency warning for phrases such as "chest pain".

**Limits:** the model is trained on a small, hand-written sample dataset covering four specializations (general medicine, cardiology, dermatology, pediatrics). It demonstrates the approach and is **not** a medical diagnosis tool.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Bootstrap 5, Axios, React Router |
| Backend | Python, Django 5, Django REST Framework, Simple JWT |
| Database | PostgreSQL via the Django ORM |
| AI / ML | Pandas, Scikit-learn (TF-IDF + Logistic Regression) |
| API docs | drf-spectacular (OpenAPI / Swagger) |
| Deployment | Render (web service + managed PostgreSQL), Gunicorn, WhiteNoise |

---

## Architecture

```
React (Vite)  ──REST/JSON──▶  Django REST Framework  ──ORM──▶  PostgreSQL
                                     │
                                     └── triage app (Pandas + Scikit-learn)
```

In production, Django also serves the built React app, so one Render service runs the whole application.

---

## API overview

| Endpoint | Purpose |
|---|---|
| `POST /api/auth/register/`, `/login/`, `/refresh/` | Registration and JWT authentication |
| `GET /api/auth/me/` | Current user |
| `/api/patients/` | Patient profiles |
| `/api/doctors/` | Doctor search, profiles, specializations |
| `/api/hospitals/` | Hospitals |
| `/api/appointments/` | Booking, cancelling, doctor availability |
| `/api/records/consultations/` | Medical records |
| `/api/prescriptions/` | Prescriptions |
| `/api/audit/` | Access logs |
| `POST /api/triage/` | AI symptom checker |

Full interactive documentation is available at `/api/docs/`.

---

## Project structure

```
MediConnect/
├── backend/
│   ├── accounts/          # custom user model, auth, roles
│   ├── patients/          # patient profiles
│   ├── doctors/           # doctor profiles, specializations
│   ├── hospitals/
│   ├── appointments/      # availability and booking logic
│   ├── medical_records/   # consultations
│   ├── prescriptions/
│   ├── common/            # permissions, access log, demo seed command
│   ├── triage/            # AI symptom checker (Pandas + Scikit-learn)
│   └── config/            # settings and URL routing
├── frontend/
│   └── src/               # pages, layouts, auth context, API client
├── build.sh               # Render build script
└── render.yaml            # Render blueprint
```

---

## Run locally

**Requirements:** Python 3.12+, Node.js 20+, PostgreSQL 15+

**1. Create the database** (in `psql` or pgAdmin):
```sql
CREATE USER mediconnect WITH PASSWORD 'mediconnect' CREATEDB;
CREATE DATABASE mediconnect OWNER mediconnect;
```

**2. Start the backend:**
```bash
cd backend
python -m venv venv
venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env           # Windows: copy .env.example .env
python manage.py migrate
python manage.py seed_demo
python manage.py runserver
```

**3. Start the frontend** (in a second terminal):
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. `seed_demo` prints demo logins for a patient, a doctor and an admin. The Django admin is at http://127.0.0.1:8000/admin/.

---

## Deployment

The repository includes a Render Blueprint (`render.yaml`) that creates the web service and a PostgreSQL database.

1. Push the repository to GitHub.
2. In Render, choose **New → Blueprint** and select the repository.
3. Set `DEMO_PASSWORD` when prompted.
4. Optionally set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to create an administrator account for `/admin/`.

---

## Roadmap

- Automated test suite for the API (authentication, booking, permissions)
- Larger training dataset with accuracy metrics for the symptom checker
- In-app admin dashboard with usage statistics
- Email notifications for appointment confirmations

---

## Author

**Suresh Yetcham**
MCA student and full-stack developer
GitHub: [@sureshyetcham](https://github.com/sureshyetcham)

---

## Disclaimer

MediConnect is an educational project. It does not provide medical advice, diagnosis or treatment.
