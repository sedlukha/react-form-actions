import { renderHook } from "@testing-library/react"
import { createRef } from "react"
import { afterEach, describe, expect, it } from "vitest"

import { usePreventFormReset } from "./index.js"

const addForm = (id: string) => {
  const form = document.createElement("form")
  form.id = id
  document.body.append(form)
  return form
}

const fireReset = (form: HTMLFormElement) => {
  const event = new Event("reset", { cancelable: true })
  form.dispatchEvent(event)
  return event
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("usePreventFormReset", () => {
  it("prevents the reset when targeted by formId", () => {
    const form = addForm("by-id")

    renderHook(() => usePreventFormReset({ formId: "by-id" }))

    const event = fireReset(form)
    expect(event.defaultPrevented).toBe(true)
  })

  it("prevents the reset when targeted by formRef", () => {
    const form = addForm("by-ref")
    const formRef = createRef<HTMLFormElement>()
    formRef.current = form

    renderHook(() => usePreventFormReset({ formRef }))

    const event = fireReset(form)
    expect(event.defaultPrevented).toBe(true)
  })

  it("does not prevent the reset when forceDisabled is true", () => {
    const form = addForm("disabled")

    renderHook(() =>
      usePreventFormReset({ forceDisabled: true, formId: "disabled" }),
    )

    const event = fireReset(form)
    expect(event.defaultPrevented).toBe(false)
  })

  it("stops preventing after unmount", () => {
    const form = addForm("cleanup")

    const { unmount } = renderHook(() =>
      usePreventFormReset({ formId: "cleanup" }),
    )
    unmount()

    const event = fireReset(form)
    expect(event.defaultPrevented).toBe(false)
  })
})
