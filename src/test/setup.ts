import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, beforeEach } from 'vitest'
import { resetUsers } from '../mocks/handlers'
import { server } from './server'

// Browser features that jsdom does not implement.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
  this.dispatchEvent(new Event('close'))
}
Element.prototype.setPointerCapture ??= () => {}
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

beforeAll(() => server.listen())
beforeEach(() => window.history.replaceState(null, '', '/'))
afterEach(() => {
  cleanup()
  server.resetHandlers()
  resetUsers()
})
afterAll(() => server.close())
