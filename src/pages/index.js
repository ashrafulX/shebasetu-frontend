import { isLive } from '../components/LiveSerial'
import { thisMonth } from '../components/Period'
import { today } from '../lib/format'
import { NEWEST } from '../lib/notifications'
import { RARELY_CHANGES } from '../lib/useApi'
import Appointment from './Appointment'
import Appointments from './Appointments'
import Bill from './Bill'
import Bills from './Bills'
import Book from './Book'
import DeskBook from './DeskBook'
import Doctors from './Doctors'
import FinanceReport from './FinanceReport'
import Home from './Home'
import Lab, { labQuery } from './Lab'
import LabItem from './LabItem'
import Leave from './Leave'
import ManageDoctors, { ManageDoctor } from './ManageDoctors'
import ManageTests, { ManageTest } from './ManageTests'
import Management from './Management'
import NewPatient from './NewPatient'
import Notifications from './Notifications'
import Patient from './Patient'
import Patients from './Patients'
import Payments from './Payments'
import Profile from './Profile'
import Queue from './Queue'
import Report from './Report'
import Reports from './Reports'
import Reschedule from './Reschedule'
import Visit, { visitNeeds } from './Visit'
import Welcome from './Welcome'

const PATIENT = ['PATIENT']
const DESK = ['STAFF', 'ADMIN']
const DOCTOR = ['DOCTOR']
const ADMIN = ['ADMIN']
const FINANCE = ['ACCOUNTANT', 'ADMIN']
const LAB = ['LAB_TECH', 'PATHOLOGIST', 'ADMIN']

const list = (path, query = '') => `${path}?${query && `${query}&`}page=1`
const BRANCHES = { path: '/branches/', maxAge: RARELY_CHANGES }
const ALL_BRANCHES = { path: '/branches/', all: true, maxAge: RARELY_CHANGES }

const liveNeed = (items) => {
  const now = items.find((a) => isLive(a, today()))
  return now && `/appointments/${now.id}/live/`
}

const HOME_NEEDS = {
  PATIENT: () => [{ path: '/appointments/', then: (d) => liveNeed(d.results) }],
  DOCTOR: () => ['/queues/'],
  STAFF: () => ['/queues/', '/appointments/?status=NEEDS_RESCHEDULE'],
  LAB_TECH: () => ['/test-items/summary/'],
  PATHOLOGIST: () => ['/test-items/summary/'],
  ACCOUNTANT: () => [`/invoices/report/?start_date=${today()}&end_date=${today()}`],
  ADMIN: () => [`/analytics/?start=${today()}&end=${today()}`, '/queues/'],
}

const doctorsNeeds = ({ search }) => [list('/doctors/', `${new URLSearchParams({ is_active: 'true', ...Object.fromEntries(search) })}`), BRANCHES]

/**
 * Menu and routes come from this one list, so a hidden page is also a closed page.
 * No roles = everybody who is signed in. No label = not in the menu.
 * needs = what the page loads first, so it can be ready before the click.
 * open = guests may read it too. Guest = guests see this other page there.
 */
export const PAGES = [
  { path: '/', icon: 'home', label: 'Home', Page: Home, Guest: Welcome, needs: (x) => (x.user ? HOME_NEEDS[x.user.role]() : doctorsNeeds(x)) },
  { path: '/doctors', icon: 'doctor', label: 'Doctors', Page: Doctors, roles: PATIENT, open: true, needs: doctorsNeeds },
  { path: '/doctors/:id', Page: Book, roles: PATIENT, open: true, needs: ({ id, user }) => [`/doctors/${id}/`, ...(user ? ['/patients/'] : [])] },
  { path: '/appointments', icon: 'calendar', label: 'Appointments', Page: Appointments, roles: [...PATIENT, ...DESK], needs: ({ user, search }) => [user.role === 'PATIENT' ? list('/appointments/') : `/appointments/?${search}&page=1`] },
  { path: '/appointments/:id', Page: Appointment, roles: [...PATIENT, ...DESK], needs: ({ id }) => [`/appointments/${id}/`] },
  { path: '/appointments/:id/reschedule', Page: Reschedule, roles: [...PATIENT, ...DESK], needs: ({ id }) => [{ path: `/appointments/${id}/`, then: (a) => `/doctors/${a.doctor}/` }] },
  { path: '/queue/:id', Page: Queue, roles: [...DESK, ...DOCTOR], needs: ({ id }) => [`/queues/${id}/`] },
  { path: '/visit/:id', Page: Visit, roles: DOCTOR, needs: ({ id }) => [visitNeeds(id)] },
  { path: '/patients', icon: 'people', label: 'Patients', Page: Patients, roles: [...DESK, ...DOCTOR], needs: () => [list('/patients/', 'search=')] },
  { path: '/patients/new', Page: NewPatient, roles: DESK },
  { path: '/patients/:id', Page: Patient, roles: [...DESK, ...DOCTOR], needs: ({ id }) => [`/patients/${id}/history/`, list('/test-orders/', `patient=${id}`)] },
  { path: '/patients/:id/book', Page: DeskBook, roles: DESK, needs: ({ id }) => [`/patients/${id}/`] },
  { path: '/leave', icon: 'leave', label: 'My leave', Page: Leave, roles: DOCTOR, needs: () => [list('/leaves/')] },
  { path: '/lab', icon: 'lab', label: 'Lab work', Page: Lab, roles: LAB, needs: ({ user, search }) => [list('/test-items/', labQuery(user, search))] },
  { path: '/lab/:id', Page: LabItem, roles: LAB, needs: ({ id }) => [`/test-items/${id}/`] },
  { path: '/bills', icon: 'bill', label: 'Bills', Page: Bills, roles: ['STAFF', ...FINANCE], needs: ({ search }) => [`/invoices/?${search}&page=1`] },
  { path: '/bills/:id', Page: Bill, roles: ['STAFF', ...FINANCE], needs: ({ id }) => [`/invoices/${id}/`] },
  { path: '/payments', Page: Payments, roles: FINANCE, needs: () => [list('/transactions/', 'type=&method=')] },
  { path: '/money', icon: 'chart', label: 'Money report', Page: FinanceReport, roles: ['ACCOUNTANT'], needs: () => [`/invoices/report/?start_date=${thisMonth().from}&end_date=${today()}`, ALL_BRANCHES] },
  { path: '/management', icon: 'chart', label: 'Report', Page: Management, roles: ADMIN, needs: () => [`/analytics/?start=${thisMonth().from}&end=${today()}`, ALL_BRANCHES] },
  { path: '/manage/doctors', icon: 'doctor', label: 'Doctor times', Page: ManageDoctors, roles: ADMIN, needs: () => [list('/doctors/')] },
  { path: '/manage/doctors/:id', Page: ManageDoctor, roles: ADMIN, needs: ({ id }) => [`/doctors/${id}/`] },
  { path: '/manage/tests', icon: 'report', label: 'Tests', Page: ManageTests, roles: ADMIN, needs: ({ search }) => [list('/tests/', `search=${encodeURIComponent(search.get('search') || '')}`)] },
  { path: '/manage/tests/new', Page: ManageTest, roles: ADMIN },
  { path: '/manage/tests/:id', Page: ManageTest, roles: ADMIN, needs: ({ id }) => [`/tests/${id}/`] },
  { path: '/reports', icon: 'report', label: 'Reports', Page: Reports, roles: PATIENT, needs: () => [list('/test-orders/')] },
  { path: '/reports/:id', Page: Report, roles: [...PATIENT, ...DESK, ...DOCTOR], needs: ({ id }) => [`/reports/${id}/`] },
  { path: '/notifications', Page: Notifications, needs: () => [NEWEST] },
  { path: '/profile', icon: 'person', label: 'Account', Page: Profile, needs: ({ user }) => (user.role === 'PATIENT' ? ['/patients/'] : []) },
]
