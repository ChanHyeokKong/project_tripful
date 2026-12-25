export async function tripApi(path, options) {
  const response = await fetch(`/api/trips${path}`, { cache: 'no-store', ...options })
  if (!response.ok) {
    const messages = {
      400: '여행 기간, 방문 도시, 일정과 회고 입력을 확인해 주세요.',
      401: '로그인이 필요합니다.',
      404: '여행을 찾을 수 없습니다.',
    }
    throw new Error(`${messages[response.status] || '여행 정보를 처리하지 못했습니다.'} (HTTP ${response.status})`)
  }
  return response.status === 204 ? null : response.json()
}
