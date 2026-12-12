import { CalendarDays, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { ProfileField, ReadonlySegment, ReadonlySelect } from './ProfileFields'

export function ProfileDetailsPanel ({ profile, onChange }) {
  return (
    <div className='border border-slate-200 rounded shadow-[0_1px_2px_rgba(15,23,42,0.04)] p-3.5 border-solid bg-white'>
      <div className='profile-form-grid'>
        <ProfileField
          label='Name'
          name='name'
          value={profile.name}
          required
          icon={UserRound}
          onChange={onChange}
        />
        <ProfileField
          label='Email'
          name='email'
          value={profile.email}
          required
          type='email'
          icon={Mail}
          onChange={onChange}
        />
        <ProfileField
          label='Date of Birth'
          name='dateOfBirth'
          value={profile.dateOfBirth}
          required
          type='date'
          icon={CalendarDays}
          onChange={onChange}
        />

        <ProfileField
          label='User Name'
          name='userName'
          value={profile.userName}
          required
          onChange={onChange}
        />
        <ProfileField
          label='Whatsapp Number'
          name='whatsappNo'
          value={profile.whatsappNo}
          icon={Phone}
          onChange={onChange}
        />
        <ReadonlySelect label='Time Zone' value={profile.time_zone} />
        
      </div>

      <label className='profile-address-field is-editable'>
        <span className='profile-form-label'>Address</span>
        <textarea
          name='address'
          value={profile.address || ''}
          rows={7}
          onChange={event => onChange('address', event.target.value)}
          placeholder='Enter address'
        />
      </label>
    </div>
  )
}
