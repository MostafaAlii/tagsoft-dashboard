import { useTranslation } from 'react-i18next'
import { ChevronDown, LogOut, Settings, User } from 'lucide-react'
import {
  Dropdown,
  DropdownItem,
  DropdownSeparator,
} from '@/shared/components/ui/Dropdown/Dropdown'

type UserMenuProps = {
  name?: string
  role?: string
  email?: string
  initial?: string
}

export function UserMenu({
  name = 'مصطفى علي',
  role = 'مدير النظام',
  email = 'mostafa@tagsoft.app',
  initial = 'م',
}: UserMenuProps) {
  const { t } = useTranslation('nav')

  return (
    <Dropdown
      panelClassName="w-56"
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-surface-2"
        >
          <span className="grid size-8 place-items-center rounded-full bg-brand-soft/30 text-xs font-bold text-brand">
            {initial}
          </span>
          <span className="hidden text-start sm:block">
            <span className="block text-xs font-semibold">{name}</span>
            <span className="block text-[11px] text-muted">{role}</span>
          </span>
          <ChevronDown className="size-3.5 text-muted" />
        </button>
      )}
    >
      <div className="border-b border-line px-3 py-2">
        <p className="text-xs font-semibold">{name}</p>
        <p className="text-[11px] text-muted">{email}</p>
      </div>

      <DropdownItem>
        <User className="size-3.5" />
        {t('user.profile')}
      </DropdownItem>
      <DropdownItem>
        <Settings className="size-3.5" />
        {t('user.settings')}
      </DropdownItem>
      <DropdownSeparator />
      <DropdownItem className="text-red-600 hover:bg-red-500/10">
        <LogOut className="size-3.5" />
        {t('user.logout')}
      </DropdownItem>
    </Dropdown>
  )
}