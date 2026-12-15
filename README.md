# MediConnect — Hospital / Patient Appointment & Records System

An MCA-level full-stack project:

- **Frontend:** React 18 + Vite  - **Backend:** Django 5 + DRF (REST API, JWT)
- **Database:** PostgreSQL via Django ORM  - **AI:** Pandas + Scikit-learn
- **Deployment:** Render (`render.yaml`)

Live Demo: https://mediconnect-ysdq.onrender.com

Two user roles: **patients** (register, find doctors, book appointments, view
their medical timeline and prescriptions) and **doctors** (manage their
availability, view patients they have an appointment with, add consultations
and write prescriptions). A Django superuser can manage everything from
`/admin/`.

No Docker, no git files — just plain source code you can run directly from
VSCode or PyCharm.

---

## Step-by-step

1. Install Python 3.12, Node 20+ and PostgreSQL.
2. Create the database (in psql, as the postgres user):
   `CREATE USER mediconnect WITH PASSWORD 'mediconnect' CREATEDB;`
   `CREATE DATABASE mediconnect OWNER mediconnect;`
3. Backend: `cd backend`, `python -m venv venv`, `venv\Scripts\activate` (Mac/Linux: `source venv/bin/activate`),
   `pip install -r requirements.txt`, copy `.env.example` to `.env`, `python manage.py migrate`,
   `python manage.py seed_demo`, `python manage.py runserver`.
4. Frontend (second terminal): `cd frontend`, `npm install`, `npm run dev`, open http://localhost:5173.
5. Test the AI: log in as the patient, open Find Doctors, type "itchy skin rash".
6. Push this folder to a new GitHub repository (render.yaml must be at its top level).
7. On render.com choose New > Blueprint, pick the repository, enter a strong DEMO_PASSWORD, apply.
8. Open the `onrender.com` link. Demo logins use your DEMO_PASSWORD.

Free tier: the app sleeps when idle, and the free database expires after 30 days.
Use demo data only, never real patient records.

## What changed

- SQLite replaced by PostgreSQL (`config/settings.py`).
- New `backend/triage/`: symptom-to-specialist suggestion, trained on 32 made-up examples.
- Cloud files: `build.sh`, `render.yaml`; Django serves the React build.

---

## Project structure

```
MediConnect/
├── backend/            Django REST API
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/          settings, urls
│   ├── common/           shared base models, permissions, audit log
│   ├── accounts/         users, JWT login/register
│   ├── patients/         patient profile
│   ├── doctors/          doctor profile, specializations
│   ├── hospitals/        hospital directory
│   ├── appointments/     availability + booking
│   ├── medical_records/  consultations (medical timeline)
│   └── prescriptions/    prescriptions & medicine items
└── frontend/            React + Vite app
    └── src/
        ├── pages/patient/   patient screens
        ├── pages/doctor/    doctor screens
        ├── context/         auth state
        ├── services/        axios API client
        └── layouts/         navbar + page shell
```

---

## 1. Backend setup (Django API)

### Using a terminal (VSCode's integrated terminal, or any terminal)

```bash
cd backend

# create a virtual environment
python -m venv venv

# activate it
# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

# install dependencies
pip install -r requirements.txt

# create the database tables
python manage.py makemigrations
python manage.py migrate

# load demo doctor/patient accounts + sample data (optional but recommended)
python manage.py seed_demo

# run the server
python manage.py runserver
```

The API is now running at **http://127.0.0.1:8000/**.

- Interactive API docs: http://127.0.0.1:8000/api/docs/
- Django admin panel: http://127.0.0.1:8000/admin/

`seed_demo` prints demo logins to the terminal, also reproduced here:

| Role    | Email                     | Password       |
|---------|---------------------------|----------------|
| Patient | patient@mediconnect.local   | Patient@12345  |
| Doctor  | doctor@mediconnect.local    | Doctor@12345   |
| Admin   | admin@mediconnect.local     | Admin@12345    |

Copy `.env.example` to `.env` inside `backend/` first.

### Running this in VSCode

1. Open the `MediConnect` folder in VSCode.
2. Open a terminal (``Ctrl+` ``) and follow the steps above inside `backend/`.
3. Optional: install the Python extension, then select the `backend/venv`
   interpreter via `Ctrl+Shift+P` → "Python: Select Interpreter" so
   IntelliSense and debugging work correctly.
4. To debug, create a Run/Debug configuration of type "Python" pointing at
   `manage.py` with the argument `runserver`.

### Running this in PyCharm

1. Open the `backend` folder as a PyCharm project (or open `MediConnect` and
   mark `backend` as a Sources Root).
2. `File → Settings → Project → Python Interpreter → Add Interpreter →
   Virtualenv Environment` and point it at a new `venv` inside `backend/`.
3. Open the terminal at the bottom of PyCharm and run:
   ```bash
   pip install -r requirements.txt
   python manage.py makemigrations
   python manage.py migrate
   python manage.py seed_demo
   ```
4. Right-click `manage.py` → "Modify Run Configuration" → set the script
   parameter to `runserver`, then Run.
   (Or just keep using the terminal with `python manage.py runserver`.)

---

## 2. Frontend setup (React app)

Requires [Node.js](https://nodejs.org/) 18+ installed.

```bash
cd frontend
npm install
npm run dev
```

The app opens at **http://localhost:5173/**. It automatically proxies
`/api` requests to the Django server at `http://127.0.0.1:8000`, so make
sure the backend is running first (see above).

### Running this in VSCode

1. Open a terminal, `cd frontend`, run `npm install` then `npm run dev`.
2. Install the "ES7+ React/Redux/JS snippets" extension if you'd like
   better JSX autocompletion (optional).

### Running this in PyCharm

PyCharm Professional has JavaScript/React support out of the box.

1. Open `frontend` as a project (or mark it as a Sources Root inside
   `MediConnect`).
2. Open the terminal at the bottom and run `npm install` then `npm run dev`.
3. You can also add an "npm" Run Configuration: `Run → Edit Configurations
   → + → npm`, set the package.json path, and choose the `dev` script.

---

## 3. Using the app

1. Start the backend (`python manage.py runserver`) — keep it running.
2. Start the frontend (`npm run dev`) — keep it running.
3. Open http://localhost:5173/login in your browser.
4. Sign in with one of the seeded demo accounts, or click "Create an
   account" to register a new patient or doctor.

**As a patient** you can: search/filter doctors, book an appointment inside
a doctor's available hours, view & cancel your appointments, browse your
medical timeline and prescriptions, edit your profile, and see the access
log of who viewed your records.

**As a doctor** you can: set your weekly availability, see upcoming
appointments and mark them complete/cancelled, look up a patient by their
patient code (or from an appointment) and — once you share an appointment
with that patient — add consultations and write prescriptions for them.

Access control note: a doctor can only view/add records for a patient once
there is at least one appointment between them. This keeps the access-control
logic simple to explain while still being a real permission check (not just
UI hiding) — the same check runs inside the Django views.

---

## 4. Common issues

- **`ModuleNotFoundError` when running `manage.py`** — you forgot to
  activate the virtual environment, or forgot `pip install -r
  requirements.txt`.
- **CORS errors in the browser console** — make sure the backend is running
  on port 8000 and the frontend on port 5173 (the defaults). If you change
  ports, update `CORS_ALLOWED_ORIGINS` in `backend/.env`.
- **"This slot is already booked" / "Doctor is not available"** — the
  doctor hasn't added availability for that weekday/time yet. Log in as
  that doctor and add a slot under "Availability".
- **Port already in use** — stop whatever else is using port 8000 or 5173,
  or run `python manage.py runserver 8001` / `npm run dev -- --port 5174`
  and update `vite.config.js`'s proxy / your browser URL accordingly.

---

## 5. What was intentionally kept simple (good talking points for a viva)

- **SQLite** instead of PostgreSQL, so there's zero database setup.
- **Access control** for doctor → patient records is a single, explainable
  rule (`common/permissions.py: doctor_has_relationship`) instead of a full
  consent-management subsystem.
- **Audit log** (`common/models.py: AccessLog`) demonstrates logging of
  sensitive actions (login, viewing a patient record, booking/cancelling)
  without building a full notifications/analytics pipeline.
- **JWT authentication** via `djangorestframework-simplejwt`, with access +
  refresh tokens and automatic redirect to login on expiry (see
  `frontend/src/services/api.js`).
- **Booking concurrency**: `appointments/services.py` uses a database
  transaction with `select_for_update()` so two patients cannot double-book
  the same doctor slot.
