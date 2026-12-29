# SebaSetu frontend

React + Vite + Tailwind CSS. The backend lives in `shebasetu-backend`.

## Run

```
npm install
npm run dev
```

Open http://localhost:5173. The backend address is in `src/services.js`; everywhere else only the endpoint is
written, for example `api('/doctors/')`.

`npm test` runs the tests, `npm run build` makes the production files in `dist`.

## Deploy on Vercel

After the first deploy, set `FRONTEND_URL` of the backend
to the address of this site and deploy the backend again. Otherwise the browser blocks every request.

## Sign-in and permissions

- The JWT pair is kept in `localStorage`. An expired access token is renewed once, automatically (`src/lib/api.js`).
- Log out cancels the refresh token on the server and signs out every open tab.
- `src/pages/index.js` lists every page and the roles that may open it. The menu and the routes both use that list.
- Hiding a page is only for convenience. The backend checks permission on every request.

## What a patient can do

Create an account, save patient details (or connect an old record with a code from the front desk), find a doctor,
book, change or cancel an appointment, follow the live serial on the day, and read prescriptions and test reports.

## What the front desk can do

Register a patient (the mobile number is checked first), correct details, give a code for an online account, book, move
or cancel an appointment, check patients in, order tests, and see who needs a new time because a doctor is away.

## What a doctor can do

See today's queue, call the next patient, read the patient's history and reports, write and correct notes, order tests,
send an absent patient to the end of the queue, and plan, start or cancel leave.

## What the lab can do

A technician takes the sample, starts the test, writes the results, or asks for a new sample. A pathologist approves the
results, sends them back, or starts a correction of an approved report. Nobody approves their own results. The front
desk marks a printed report as given and can cancel a test before the sample is taken.

## Money

The front desk and the accountant take payments and give discounts. Only the accountant or an admin gives money back.
Every payment carries a one-time key, so a second click or a retry never saves it twice. The accountant has a money
report and a list of all payments, which can be downloaded for Excel.

## What an admin can do

Everything the front desk, lab and accountant do, plus the management report, chamber times and leave of every doctor,
and tests with their price and normal range. Staff accounts are made in the Django admin (`/admin/`).
