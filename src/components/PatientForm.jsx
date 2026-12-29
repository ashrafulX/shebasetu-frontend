import { today } from '../lib/format'
import { useForm } from '../lib/useForm'
import { Button, Field, Message, Select } from './ui'

export const GENDERS = { F: 'Female', M: 'Male', O: 'Other' }
const BLOOD = [['', 'Not known'], ...['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((g) => [g, g])]
const EMPTY = { full_name: '', phone: '', date_of_birth: '', gender: '', blood_group: '', allergies: '', address: '' }

/** One form for a patient record. `identity={false}` leaves out what only the front desk may change. */
export default function PatientForm({ initial = {}, submit, identity = true, note, duplicateHelp }) {
  const start = Object.fromEntries(
    Object.keys(EMPTY)
      .filter((name) => identity || !['full_name', 'date_of_birth', 'gender'].includes(name))
      .map((name) => [name, initial[name] ?? '']),
  )
  const form = useForm(start, submit)
  return (
    <form onSubmit={form.onSubmit} className="max-w-md space-y-4">
      {identity && <Field label="Patient's full name" required maxLength={120} {...form.field('full_name')} />}
      <Field label="Mobile number" type="tel" required maxLength={16} placeholder="01XXXXXXXXX" {...form.field('phone')} />
      {identity && (
        <>
          <Field label="Date of birth" type="date" required max={today()} {...form.field('date_of_birth')} />
          <Select label="Gender" required options={[['', 'Choose'], ...Object.entries(GENDERS)]} {...form.field('gender')} />
        </>
      )}
      <Select label="Blood group" optional options={BLOOD} {...form.field('blood_group')} />
      <Field label="Allergies" optional maxLength={300} hint="For example a medicine that makes the patient ill." {...form.field('allergies')} />
      <Field label="Address" optional maxLength={200} {...form.field('address')} />
      {note && <p className="text-gray-600">{note}</p>}
      <Message>{form.message}</Message>
      {['duplicate_patient', 'possible_duplicate'].includes(form.code) && duplicateHelp && <p className="text-gray-700">{duplicateHelp}</p>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" busy={form.busy}>
          Save
        </Button>
        {/* After Save, because Enter presses the first button of a form. */}
        {form.code === 'possible_duplicate' && (
          <Button kind="plain" type="submit" value="new">
            I have no record here, save as new
          </Button>
        )}
      </div>
    </form>
  )
}
