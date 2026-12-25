export function LoadState({ state }) {
  return state.error
    ? <p role="alert">{state.error}</p>
    : <p role="status">불러오는 중입니다.</p>
}
