import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Bell } from 'lucide-react'
import { Dropdown } from '@/shared/components/ui/Dropdown/Dropdown'
import { cn } from '@/shared/lib/cn'

export type NotificationItem = {
  id: string
  title: string
  description: string
  time: string
  unread: boolean
}

const initialNotifications: NotificationItem[] = [
  { id: '1', title: 'فاتورة جديدة #1042', description: 'تم إنشاء فاتورة لعميل', time: 'قبل 5 دقائق', unread: true },
  { id: '2', title: 'مرتجع بانتظار المراجعة', description: 'مرتجع من فرع الجيزة', time: 'قبل ساعة', unread: true },
  { id: '3', title: 'المخزون قرب يخلص', description: '٣ أصناف تحت الحد الأدنى', time: 'امبارح', unread: false },
  { id: '4', title: 'تم تحديث صلاحيات مستخدم', description: 'صلاحيات موظف اتغيرت', time: 'امبارح', unread: false },
]

export function NotificationsMenu() {
  const { t } = useTranslation('nav')
  const navigate = useNavigate()
  const [notifications, setNotifications] = useState(initialNotifications)

  const unreadCount = notifications.filter((item) => item.unread).length

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, unread: false } : item)),
    )
  }

  return (
    <Dropdown
      panelClassName="w-80"
      footer={
        <button
          type="button"
          onClick={() => navigate('/notifications')}
          className="flex w-full cursor-pointer items-center justify-center px-3 py-2.5 text-xs font-semibold text-brand hover:bg-surface-2"
        >
          {t('notifications.viewAll')}
        </button>
      }
      trigger={({ toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="relative cursor-pointer rounded-xl p-2 text-muted hover:bg-surface-2 hover:text-ink"
          aria-label={t('notifications.title')}
        >
          <Bell className="size-4" />
          {unreadCount > 0 ? (
            <span className="absolute end-1.5 top-1.5 size-1.5 rounded-full bg-red-500" />
          ) : null}
        </button>
      )}
    >
      <div className="flex items-center justify-between px-3 pb-1 pt-2">
        <p className="text-[11px] font-semibold text-muted">{t('notifications.title')}</p>
        <span className="rounded-full bg-brand/10 px-1.5 text-[10px] font-semibold text-brand">
          {unreadCount}
        </span>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {notifications.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => markRead(item.id)}
            className="flex w-full cursor-pointer items-start gap-2 px-3 py-2 text-start transition hover:bg-surface-2"
          >
            <span
              className={cn(
                'mt-1.5 size-1.5 shrink-0 rounded-full',
                item.unread ? 'bg-brand' : 'bg-transparent',
              )}
            />
            <span className="min-w-0">
              <span
                className={cn(
                  'block truncate text-[13px]',
                  item.unread ? 'font-semibold text-ink' : 'text-muted',
                )}
              >
                {item.title}
              </span>
              <span className="block truncate text-[11px] text-muted">{item.description}</span>
              <span className="block text-[10px] text-muted/70">{item.time}</span>
            </span>
          </button>
        ))}
      </div>
    </Dropdown>
  )
}