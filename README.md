# SebaSetu Frontend

This is the website of SebaSetu, a healthcare system for hospitals with more than one branch.
Patients book doctors, follow their serial live and read their test reports.
Doctors, staff, lab, accounts and admin do their daily work here too.

**Built with:** React, Vite, Tailwind CSS

## Links

| | |
|---|---|
| Live website | https://shebasetu-frontend.vercel.app |
| Backend repository | https://github.com/ashrafulX/shebasetu-backend |
| API documentation | https://shebasetu-backend.vercel.app/api/swagger/ |

## Run on your computer

You need Git and Node.js 22.12 or newer.

**1. Set up the backend first**

The website gets all its data from the backend. Follow the
[backend README](https://github.com/ashrafulX/shebasetu-backend#run-on-your-computer) and keep that server running
at http://localhost:8000

**2. Clone this project** (in a new terminal)

```bash
git clone https://github.com/ashrafulX/shebasetu-frontend.git
cd shebasetu-frontend
```

**3. Install the packages**

```bash
npm install
```

**4. Connect it to your backend**

Open `src/services.js` and change the address to:

```js
export const API_URL = 'http://localhost:8000/api'
```

**5. Start the website**

```bash
npm run dev
```

Open http://localhost:5173

## How to use it

1. Open the website. You can look at doctors and their free times without an account.
2. Press **Sign in**. The menu shows only the pages for your role.

On your computer, use the accounts made by `python manage.py seed_demo`. Password: `DemoPass123!`

| Role | Email |
|---|---|
| Admin | `super.demo@sebasetu.com` |
| Staff | `staff.dhn@sebasetu.com` |
| Doctor | `dr.cardio@sebasetu.com` |
| Patient | `patient.demo@sebasetu.com` |

For the live website, use the [login credentials in the backend README](https://github.com/ashrafulX/shebasetu-backend#login-credentials).

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Makes the production files in `dist` |
