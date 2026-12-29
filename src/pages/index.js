import Appointment from './Appointment'
import Appointments from './Appointments'
import Bill from './Bill'
import Bills from './Bills'
import Book from './Book'
import DeskBook from './DeskBook'
import Doctors from './Doctors'
import FinanceReport from './FinanceReport'
import Home from './Home'
import Lab from './Lab'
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
import Visit from './Visit'

const PATIENT = ['PATIENT']
const DESK = ['STAFF', 'ADMIN']
const DOCTOR = ['DOCTOR']
const ADMIN = ['ADMIN']
const FINANCE = ['ACCOUNTANT', 'ADMIN']
const LAB = ['LAB_TECH', 'PATHOLOGIST', 'ADMIN']

/**
 * Menu and routes come from this one list, so a hidden page is also a closed page.
 * No roles = everybody who is signed in. No label = not in the menu.
 */
export const PAGES = [
  { path: '/', label: 'Home', Page: Home },
  { path: '/doctors', label: 'Doctors', Page: Doctors, roles: PATIENT },
  { path: '/doctors/:id', Page: Book, roles: PATIENT },
  { path: '/appointments', label: 'Appointments', Page: Appointments, roles: [...PATIENT, ...DESK] },
  { path: '/appointments/:id', Page: Appointment, roles: [...PATIENT, ...DESK] },
  { path: '/appointments/:id/reschedule', Page: Reschedule, roles: [...PATIENT, ...DESK] },
  { path: '/queue/:id', Page: Queue, roles: [...DESK, ...DOCTOR] },
  { path: '/visit/:id', Page: Visit, roles: DOCTOR },
  { path: '/patients', label: 'Patients', Page: Patients, roles: [...DESK, ...DOCTOR] },
  { path: '/patients/new', Page: NewPatient, roles: DESK },
  { path: '/patients/:id', Page: Patient, roles: [...DESK, ...DOCTOR] },
  { path: '/patients/:id/book', Page: DeskBook, roles: DESK },
  { path: '/leave', label: 'My leave', Page: Leave, roles: DOCTOR },
  { path: '/lab', label: 'Lab work', Page: Lab, roles: LAB },
  { path: '/lab/:id', Page: LabItem, roles: LAB },
  { path: '/bills', label: 'Bills', Page: Bills, roles: ['STAFF', ...FINANCE] },
  { path: '/bills/:id', Page: Bill, roles: ['STAFF', ...FINANCE] },
  { path: '/payments', Page: Payments, roles: FINANCE },
  { path: '/money', label: 'Money report', Page: FinanceReport, roles: ['ACCOUNTANT'] },
  { path: '/management', label: 'Report', Page: Management, roles: ADMIN },
  { path: '/manage/doctors', label: 'Doctor times', Page: ManageDoctors, roles: ADMIN },
  { path: '/manage/doctors/:id', Page: ManageDoctor, roles: ADMIN },
  { path: '/manage/tests', label: 'Tests', Page: ManageTests, roles: ADMIN },
  { path: '/manage/tests/new', Page: ManageTest, roles: ADMIN },
  { path: '/manage/tests/:id', Page: ManageTest, roles: ADMIN },
  { path: '/reports', label: 'Reports', Page: Reports, roles: PATIENT },
  { path: '/reports/:id', Page: Report, roles: [...PATIENT, ...DESK, ...DOCTOR] },
  { path: '/notifications', label: 'Notifications', Page: Notifications },
  { path: '/profile', label: 'Account', Page: Profile },
]
