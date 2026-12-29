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

## Login credentials

Sign in on the [live website](https://shebasetu-frontend.vercel.app/login).

**Password for every account:** `Admin@123`

| Role | Name | Email |
|---|---|---|
| Admin | Ashraful Islam | `admin@sebasetu.com` |
| Staff | Sadia Afrin | `staff@sebasetu.com` |
| Doctor (Cardiology) | Dr. Farhana Rahman | `farhana.rahman@sebasetu.com` |
| Doctor (Internal Medicine) | Dr. Mahmud Hasan | `mahmud.hasan@sebasetu.com` |
| Doctor (Gynecology) | Dr. Nusrat Jahan | `nusrat.jahan@sebasetu.com` |
| Doctor (Pediatrics) | Dr. Tanvir Ahmed | `tanvir.ahmed@sebasetu.com` |
| Doctor (Dermatology) | Dr. Sharmin Akter | `sharmin.akter@sebasetu.com` |
| Doctor (Orthopedics) | Dr. Kamrul Islam | `kamrul.islam@sebasetu.com` |
| Patient | Rahim Uddin | `patient@sebasetu.com` |
| Patient | Ayesha Siddika | `ayesha.siddika@sebasetu.com` |
| Patient | Sohel Rana | `sohel.rana@sebasetu.com` |
| Patient | Mim Akter | `mim.akter@sebasetu.com` |

All people and medical records here are fictional.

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

On the live website, use the [login credentials](#login-credentials) above.

On your computer, use the accounts made by `python manage.py seed_demo`. Password: `DemoPass123!`

| Role | Email |
|---|---|
| Admin | `super.demo@sebasetu.com` |
| Staff | `staff.dhn@sebasetu.com` |
| Doctor | `dr.cardio@sebasetu.com` |
| Patient | `patient.demo@sebasetu.com` |

## Other commands

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run build` | Makes the production files in `dist` |
