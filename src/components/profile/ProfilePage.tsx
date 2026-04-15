'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { useTranslation } from '@/lib/useTranslation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Moon, Sun, Languages, Save, Loader2, User } from 'lucide-react'
import { toast } from 'sonner'

export function ProfilePage() {
  const { user, theme, setTheme, locale, setLocale, login } = useAppStore()
  const { t } = useTranslation()

  // Profile form
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSaveProfile = async () => {
    if (!name || !email) {
      toast.error(t('errors.required'))
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/users/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone }),
      })
      const data = await res.json()

      if (data.success) {
        if (user) {
          login({ ...user, name: data.data.name, email: data.data.email, phone: data.data.phone, avatar: data.data.avatar })
        }
        toast.success(t('profile.profileUpdated'))
      } else {
        toast.error(data.error?.message || t('errors.500Desc'))
      }
    } catch {
      toast.error(t('errors.500Desc'))
    } finally {
      setSaving(false)
    }
  }

  const initials = user?.name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'U'

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold">{t('profile.title')}</h2>
        <p className="text-muted-foreground mt-1">{t('profile.editProfile')}</p>
      </div>

      <Tabs defaultValue="info" className="space-y-6">
        <TabsList>
          <TabsTrigger value="info">
            <User className="w-4 h-4 me-2" />
            {t('profile.personalInfo')}
          </TabsTrigger>
          <TabsTrigger value="preferences">
            {t('profile.preferences')}
          </TabsTrigger>
        </TabsList>

        {/* Personal Info Tab */}
        <TabsContent value="info">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center mb-6">
                <Avatar className="h-24 w-24 mb-4">
                  <AvatarImage src={user?.avatar} />
                  <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-lg font-semibold">{user?.name}</h3>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
                {user?.role === 'admin' && (
                  <span className="mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                    {t('profile.adminBadge')}
                  </span>
                )}
              </div>

              <Separator className="mb-6" />

              <div className="space-y-4 max-w-md mx-auto">
                <div className="grid gap-2">
                  <Label htmlFor="profile-name">{t('auth.fullName')}</Label>
                  <Input
                    id="profile-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="profile-email">{t('auth.email')}</Label>
                  <Input
                    id="profile-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="profile-phone">{t('auth.phone')}</Label>
                  <Input
                    id="profile-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+20 xxx xxx xxxx"
                  />
                </div>

                <Button onClick={handleSaveProfile} disabled={saving} className="w-full mt-4">
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 me-2 animate-spin" />
                      {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 me-2" />
                      {t('common.save')}
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preferences Tab */}
        <TabsContent value="preferences">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">{t('profile.preferences')}</CardTitle>
              <CardDescription>{t('profile.preferencesDesc')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Theme */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    {theme === 'light' ? <Sun className="w-5 h-5 text-primary" /> : <Moon className="w-5 h-5 text-primary" />}
                  </div>
                  <div>
                    <div className="font-medium">{t('profile.theme')}</div>
                    <div className="text-sm text-muted-foreground">
                      {t('profile.currently')}: {theme === 'light' ? t('profile.light') : t('profile.dark')}
                    </div>
                  </div>
                </div>
                <Select value={theme} onValueChange={(v) => setTheme(v as 'light' | 'dark')}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">
                      <span className="flex items-center gap-2">
                        <Sun className="w-4 h-4" />
                        {t('profile.light')}
                      </span>
                    </SelectItem>
                    <SelectItem value="dark">
                      <span className="flex items-center gap-2">
                        <Moon className="w-4 h-4" />
                        {t('profile.dark')}
                      </span>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Language */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10">
                    <Languages className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <div className="font-medium">{t('profile.language')}</div>
                    <div className="text-sm text-muted-foreground">
                      {t('profile.currently')}: {locale === 'en' ? t('profile.english') : t('profile.arabic')}
                    </div>
                  </div>
                </div>
                <Select value={locale} onValueChange={(v) => setLocale(v as 'en' | 'ar')}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t('profile.english')}</SelectItem>
                    <SelectItem value="ar">{t('profile.arabic')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
