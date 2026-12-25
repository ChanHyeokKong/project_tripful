import { useEffect, useState } from 'react'
import { AccountPage } from './features/account/AccountPage.jsx'
import { accountPages } from './features/account/accountPages.js'
import { endSession, getProfile } from './features/account/accountApi.js'
import { CityPage } from './features/trips/pages/CityPage.jsx'
import { DestinationsPage } from './features/trips/pages/DestinationsPage.jsx'
import { MyTripsPage } from './features/trips/pages/MyTripsPage.jsx'
import { TripDetailPage } from './features/trips/pages/TripDetailPage.jsx'
import { TripEditorPage } from './features/trips/pages/TripEditorPage.jsx'
import { Header } from './layout/Header.jsx'
import './App.css'
import './features/trips/Trips.css'

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [profile, setProfile] = useState(undefined)
  const [path, setPath] = useState(currentPath)
  const [loggingOut, setLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState('')
  const accountPage = Object.hasOwn(accountPages, path) ? accountPages[path] : null

  useEffect(() => {
    const controller = new AbortController()
    getProfile(controller.signal)
      .then(setProfile)
      .catch(() => {
        if (!controller.signal.aborted) setProfile(null)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    function restorePath() {
      setPath(currentPath())
    }
    window.addEventListener('popstate', restorePath)
    return () => window.removeEventListener('popstate', restorePath)
  }, [])

  function navigate(href) {
    window.history.pushState(null, '', href)
    setPath(currentPath())
    window.scrollTo(0, 0)
  }

  function followInternalLink(event) {
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return

    const link = event.target.closest('a[href^="/"]')
    if (!link || link.origin !== window.location.origin || link.target || link.hasAttribute('download')) return

    event.preventDefault()
    navigate(link.href)
  }

  async function logout() {
    setLoggingOut(true)
    setLogoutError('')
    try {
      const response = await endSession()
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      setProfile(null)
      if (currentPath() === '/mypage' || currentPath().startsWith('/trips')) navigate('/')
    } catch (failure) {
      const message = '로그아웃하지 못했습니다. 다시 시도해 주세요.'
      setLogoutError(import.meta.env.DEV ? `${message} (${failure.message})` : message)
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <div onClick={followInternalLink}>
      <Header path={path} profile={profile} onLogout={logout} loggingOut={loggingOut} />
      <main className="page">
        {logoutError && <p role="alert">{logoutError}</p>}
        {accountPage ? (
          <AccountPage key={path} path={path} page={accountPage} />
        ) : path === '/' ? (
          <DestinationsPage />
        ) : path === '/mypage' ? (
          <section>
            <h1>마이페이지</h1>
            {profile === undefined ? (
              <p role="status">계정 정보를 불러오는 중입니다.</p>
            ) : profile ? (
              <p>닉네임 {profile.nickname}</p>
            ) : (
              <a href="/login">로그인</a>
            )}
          </section>
        ) : /^\/cities\/\d+$/.test(path) ? (
          <CityPage key={path} cityId={path.split('/').at(-1)} />
        ) : /^\/explore\/trips\/\d+$/.test(path) ? (
          <TripDetailPage key={path} tripId={path.split('/').at(-1)} />
        ) : /^\/trips(?:\/(?:new|\d+(?:\/edit)?))?$/.test(path) ? (
          <PrivateTrips path={path} profile={profile} navigate={navigate} />
        ) : (
          <>
            <h1>페이지를 찾을 수 없습니다</h1>
            <a href="/">홈으로 돌아가기</a>
          </>
        )}
      </main>
    </div>
  )
}

function PrivateTrips({ path, profile, navigate }) {
  if (profile === undefined) return <p role="status">계정 정보를 불러오는 중입니다.</p>
  if (!profile) return <p>여행을 기록하려면 <a href="/login">로그인</a>해 주세요.</p>
  if (path === '/trips') return <MyTripsPage />
  if (path === '/trips/new') return <TripEditorPage key={path} navigate={navigate} />
  const tripId = path.split('/')[2]
  return path.endsWith('/edit')
    ? <TripEditorPage key={path} tripId={tripId} navigate={navigate} />
    : <TripDetailPage key={path} tripId={tripId} owner />
}

export default App
