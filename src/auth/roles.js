export const ROLE_NAMES = {
  PATIENT: 'Patient',
  DOCTOR: 'Doctor',
  STAFF: 'Front desk',
  LAB_TECH: 'Lab technician',
  PATHOLOGIST: 'Pathologist',
  ACCOUNTANT: 'Accountant',
  ADMIN: 'Admin',
}

/** Front desk work. An admin can do it too. */
export const isDesk = (user) => ['STAFF', 'ADMIN'].includes(user.role)

/** No roles means every signed-in person. The server checks again on every request. */
export const canOpen = (user, roles) => Boolean(user) && (!roles || roles.includes(user.role))
