import { Hospital, ChevronDown, LogOut, Menu, UserRound } from 'lucide-react'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import Spinner from './ui/Spinner'
import NotificationBell from './ui/NotificationBell'
import LoadingBar from './LoadingBar'
import { useAuth } from '@auth/components/AuthProvider'
import { saveAuthSession } from '@auth/utils/authStorage'
import { selectSuperAdminCompany } from './data/superAdminCompany.service'
import { toast } from 'react-toastify'
import Clock from '@components/ui/Clock'
import { ALLOW_NOTIFICATIONS } from '@/api/config'
import { formatUserRole, getInitials } from '@/utils/common'
import SmartSelectInput from '@/components/form-inputs/smartSelectInput'
import CartButton from '@/modules/cart/components/CartButton'

const getClinicName = (user = {}) => user?.clinic_name || ''

function TopBar ({ onLogout, onMenuToggle, isMenuOpen = false }) {
  const navigate = useNavigate()
  const { authSession, login } = useAuth() || {}

  const [isLoggingOut, setLoggingOut] = useState(false)
  const [storedUser, setStoredUser] = useState(null)
  const [isProfileOpen, setProfileOpen] = useState(false)
  const [isCompanyChanging, setCompanyChanging] = useState(false)

  const profileMenuRef = useRef(null)
  const handlePerformanceRedirect = () => {
    if (!userId) {
      console.error('Logged-in user ID not found')
      return
    }
    const today = new Date()
    const currentFromDate = new Date(today.getFullYear(), today.getMonth(), 1)
      .toISOString()
      .split('T')[0]
    const currentToDate = today.toISOString().split('T')[0]

    navigate(`/reports/performance/${userId}`, {
      state: {
        fromTopBar: true,
        performanceFilters: {
          fromDate: currentFromDate,
          toDate: currentToDate
        }
      }
    })
  }
  const user = useMemo(
    () => authSession?.user || storedUser || {},
    [authSession?.user, storedUser]
  )
  const userId = user?.user_id || user?.id
  const clinicName = getClinicName(user)
  const isSuperAdmin =
    String(user?.role_slug || '').toLowerCase() === 'super_admin'

  const handleProfileToggle = () => {
    const willOpen = !isProfileOpen
    setProfileOpen(willOpen)
  }

  const handleCompanyChange = async selectedCompanyId => {
    const companyId = Number(selectedCompanyId || 0)
    if (
      !companyId ||
      companyId === Number(user?.company_id) ||
      isCompanyChanging
    )
      return

    setCompanyChanging(true)
    const response = await selectSuperAdminCompany(companyId)
    if (!response?.success) {
      toast.error(response?.message || 'Unable to change company')
      setCompanyChanging(false)
      return
    }

    const selectedCompany = response?.data || {}
    const nextUser = {
      ...user,
      company_id: selectedCompany.company_id || companyId,
      company_name: selectedCompany.company_name || ''
    }
    const nextSession = {
      ...authSession,
      user: nextUser,
      authid: authSession?.authid || userId
    }
    saveAuthSession(nextSession)
    login?.(nextSession)
    setStoredUser(nextUser)
    toast.success('Company changed successfully')
    window.setTimeout(() => window.location.assign('/dashboard'), 250)
  }

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user')
      if (stored) {
        setStoredUser(JSON.parse(stored))
      }
    } catch (error) {
      console.error('User parse error', error)
    }
  }, [])

  useEffect(() => {
    const handleOutsideClick = event => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  const handleLogout = async () => {
    if (isLoggingOut) return
    setLoggingOut(true)
    setTimeout(async () => {
      await onLogout?.()
      setLoggingOut(false)
    }, 1200)
  }

  return (
    <div className='topbar-shell'>
      <header className='topbar'>
        <div className='topbar-left'>
          <button
            type='button'
            className='mobile-menu-button'
            onClick={onMenuToggle}
            aria-label={
              isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={isMenuOpen}
          >
            <Menu size={19} />
          </button>
          <div className='topbar-greeting p-2'>
            <h5 className='relative text-slate-600 font-bold text-sm'>
              Welcome back, {user?.name || 'User'}
              {/* <span className="ml-1 absolute animate-bounce">👋</span> */}
            </h5>
            <h5 className='capitalize relative text-xs'>
              {user?.role_slug ? formatUserRole(user?.role_slug) : 'User'}
            </h5>
          </div>
        </div>
        <div className='topbar-right'>
          {clinicName && (
            <span className='topbar-company' title={clinicName}>
              <Hospital size={14} color={'#f44336e8'} />
              <span>{clinicName}</span>
            </span>
          )}

          <CartButton />
          {ALLOW_NOTIFICATIONS && <NotificationBell />}

          <div className='topbar-profile-menu' ref={profileMenuRef}>
            <button
              type='button'
              className='topbar-profile'
              onClick={handleProfileToggle}
            >
              <span className='topbar-profile-ring'>
                {getInitials(user?.name)}
              </span>

              <span className='topbar-profile-name'>
                {user?.name || 'User'}
              </span>

              <ChevronDown
                size={13}
                className={isProfileOpen ? 'is-open' : ''}
              />
            </button>

            {isProfileOpen && (
              <div className='profile-dropdown'>
                <div className='profile-dropdown-user'>
                  <span className='topbar-profile-ring'>
                    {getInitials(user?.name)}
                  </span>

                  <div className='profile-dropdown-copy'>
                    <span>{user?.name || 'User'}</span>
                    <small>{user?.role || user?.role_name || 'Account'}</small>
                  </div>
                </div>

                {isSuperAdmin && (
                  <div className='profile-company-switcher'>
                    <label htmlFor='super-admin-company'>Active company</label>
                    <div className='profile-company-select-wrap'>
                      <SmartSelectInput
                        id='super-admin-company'
                        field={{
                          name: 'company_id',
                          disabled: isCompanyChanging
                        }}
                        value={user?.company_id || ''}
                        onSelect={handleCompanyChange}
                        config={{
                          type: 'company',
                          source: 'company_master',
                          apiUrl: '/companies/switcher-options',
                          valueKey: 'company_id',
                          labelKey: 'company_name',
                          placeholder: 'Select company',
                          preload: true,
                          cache: false,
                          remoteSearch: false,
                          dropdownPortal: true,
                          rowHeight: 36
                        }}
                      />
                    </div>
                  </div>
                )}

                <button
                  type='button'
                  className='profile-dropdown-item'
                  onClick={() => {
                    setProfileOpen(false)
                    navigate('/profile')
                  }}
                >
                  <UserRound size={14} />
                  Profile
                </button>
                <button
                  type='button'
                  className='profile-dropdown-item danger'
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? (
                    <Spinner classNames='mx-1' />
                  ) : (
                    <LogOut size={14} />
                  )}
                  Logout
                </button>
              </div>
            )}
          </div>
          <div className='topbar-clock'>
            <Clock />
          </div>
        </div>
      </header>

      <LoadingBar />
    </div>
  )
}

export default TopBar
