import { useState } from 'react'
import { submitAccount } from './accountApi.js'

export function AccountPage({ path, page }) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const signup = path === '/signup'
  const recovery = path === '/forgot-password'
  const registered = path === '/login' &&
    new URLSearchParams(window.location.search).get('registered') === '1'

  async function submit(event) {
    event.preventDefault()
    if (pending || recovery) return

    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const payload = { email: fields.email.trim(), password: fields.password }
    if (signup) payload.nickname = fields.nickname.trim()
    setError('')
    setPending(true)
    const endpoint = signup ? '/api/auth/signup' : '/api/auth/login'
    try {
      const response = await submitAccount(endpoint, payload)
      if (response.ok) {
        window.location.assign(signup ? '/login?registered=1' : '/')
        return
      }
      const messages = {
        400: '입력 내용을 확인해 주세요.',
        401: '이메일 또는 비밀번호가 올바르지 않습니다.',
        404: '계정 API를 찾을 수 없습니다. 실행 중인 백엔드가 최신 코드인지 확인해 주세요.',
        409: '이미 가입된 이메일입니다.',
      }
      const message = messages[response.status] || '요청 처리 중 문제가 발생했습니다.'
      if (import.meta.env.DEV) {
        const details = await response.json().catch(() => null)
        const diagnostic = [`POST ${endpoint}`, `HTTP ${response.status}`,
          details?.code, details?.errorId, ...(details?.fields ?? [])].filter(Boolean).join(' · ')
        console.warn('계정 API 요청 실패', diagnostic)
        setError(`${message} (${diagnostic})`)
      } else {
        setError(message)
      }
    } catch {
      const message = '서버에 연결할 수 없습니다. 다시 시도해 주세요.'
      setError(import.meta.env.DEV ? `${message} (POST ${endpoint})` : message)
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="account-page">
      <h1>{page.title}</h1>
      <form onSubmit={submit}>
        {signup && (
          <label>
            닉네임
            <input name="nickname" autoComplete="nickname" maxLength={255} required />
          </label>
        )}
        <label>
          이메일
          <input name="email" type="email" autoComplete="username" maxLength={255} required />
        </label>
        {page.password && (
          <label>
            비밀번호
            <input name="password" type="password" autoComplete={page.password}
              minLength={signup ? 8 : 1} maxLength={128} required />
          </label>
        )}
        <button className="button" type="submit" disabled={pending || recovery}>
          {pending ? '처리 중…' : page.action}
        </button>
      </form>
      {error && <p className="account-status" role="alert">{error}</p>}
      {!error && registered && <p role="status">가입이 완료되었습니다. 로그인해 주세요.</p>}
      {recovery && <p className="account-status">비밀번호 재설정 기능은 준비 중입니다.</p>}
      <div className="account-links">
        {path === '/login' ? (
          <>
            <a href="/signup">회원가입</a>
            <a href="/forgot-password">비밀번호 찾기</a>
          </>
        ) : (
          <a href="/login">로그인으로 돌아가기</a>
        )}
      </div>
    </section>
  )
}
