import { formatUserRole, getInitials } from '@/utils/common'
import React from 'react'

function UserHeader({ user = null }) {
    return (
        <div className='flex flex-col gap-3 rounded-sm border border-slate-100 bg-white p-[12px] sm:p-[12px] shadow-xs sm:flex-row sm:items-center sm:justify-between h-[72px] sm:h-[88px] '>
            <div className='flex items-center'>
                <div className='bg-gray-400 rounded-full flex justify-center items-center w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] shrink-0'>
                    <h4 className='text-2xl font-bold'>
                        {getInitials(user.name || "User")}
                    </h4>
                </div>
                <div className='p-2'>
                    <p className='text-[12px] font-extralight text-slate-500'>Good Morning,</p>
                    <p className='text-sm sm:text-base font-bold text-slate-700'>{user.name}</p>
                    <p className='text-[11px] font-extralight text-slate-500'>Have a productive day! Keep visiting, keep growing.</p>
                </div>
            </div>
            <div className='h-15'>
                <div className='p-2 flex flex-col justify-start'>
                    <p className='text-[12px] font-extralight text-slate-500 capitalize'> {formatUserRole(user.role_slug || "User")}</p>
                </div>
            </div>
        </div>
    )
}

export default UserHeader