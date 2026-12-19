export function createBus() {
  // Each session owns its event target. React effects can return the disposer from on().
  const target = new EventTarget()
  return {
    on(name, callback) {
      const listener = (event) => callback(event.detail)
      target.addEventListener(name, listener)
      return () => target.removeEventListener(name, listener)
    },
    emit(name, detail) {
      target.dispatchEvent(new CustomEvent(name, { detail }))
    },
  }
}
