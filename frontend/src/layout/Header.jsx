export function Header({ path, profile, onLogout, loggingOut }) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="/">Tripful</a>
        <nav aria-label="주 메뉴">
          <a href="/" aria-current={path === '/' ? 'page' : undefined}>홈</a>
          <a href="/trips" aria-current={path === '/trips' ? 'page' : undefined}>
            내 여행
          </a>
        </nav>
        {profile ? (
          <div className="header-profile">
            <a className="profile-link" href="/mypage" aria-label="마이페이지"
              aria-current={path === '/mypage' ? 'page' : undefined}>
              <span className="person-icon" aria-hidden="true" />
            </a>
            <span>{profile.nickname} 님</span>
            <button className="logout-button" type="button" onClick={onLogout} disabled={loggingOut}>
              {loggingOut ? '처리 중…' : '로그아웃'}
            </button>
          </div>
        ) : profile === null ? (
          <a className="button login-link" href="/login">로그인</a>
        ) : null}
      </div>
    </header>
  )
}
