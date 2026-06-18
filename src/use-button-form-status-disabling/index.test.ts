import { renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it } from "vitest"

import { useButtonFormStatusDisabling } from "./index.js"

const FORM_ID = "test-form"

const setupForm = (innerHtml: string) => {
  document.body.innerHTML = `<form id="${FORM_ID}">${innerHtml}</form>`
  return {
    button: document.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement,
    input: document.querySelector("input") as HTMLInputElement,
  }
}

const fire = (el: HTMLElement, type: string) => {
  el.dispatchEvent(new Event(type, { bubbles: true }))
}

const render = (props?: {
  isPending?: boolean
  lastSubmittedFormValues?: FormData
}) =>
  renderHook(
    (p: { isPending?: boolean; lastSubmittedFormValues?: FormData }) =>
      useButtonFormStatusDisabling({ formId: FORM_ID, ...p }),
    { initialProps: props ?? {} },
  )

afterEach(() => {
  document.body.innerHTML = ""
})

describe("useButtonFormStatusDisabling", () => {
  it("disables the button when nothing changed", () => {
    const { button } = setupForm(
      '<input name="name" /><button type="submit">Save</button>',
    )

    render()

    expect(button.disabled).toBe(true)
  })

  it("enables the button after a real change", () => {
    const { button, input } = setupForm(
      '<input name="name" /><button type="submit">Save</button>',
    )

    render()
    input.value = "hello"
    fire(input, "input")

    expect(button.disabled).toBe(false)
  })

  it("disables again when the value returns to the original", () => {
    const { button, input } = setupForm(
      '<input name="name" value="start" /><button type="submit">Save</button>',
    )

    render()
    input.value = "changed"
    fire(input, "input")
    expect(button.disabled).toBe(false)

    input.value = "start"
    fire(input, "input")
    expect(button.disabled).toBe(true)
  })

  it("keeps the button disabled while the form is invalid, even if changed", () => {
    const { button, input } = setupForm(
      '<input name="name" required value="start" /><button type="submit">Save</button>',
    )

    render()
    input.value = ""
    fire(input, "input")

    expect(button.disabled).toBe(true)
  })

  it("disables the button while pending", () => {
    const { button, input } = setupForm(
      '<input name="name" /><button type="submit">Save</button>',
    )

    const { rerender } = render()
    input.value = "hello"
    fire(input, "input")
    expect(button.disabled).toBe(false)

    rerender({ isPending: true })
    expect(button.disabled).toBe(true)
  })

  it("tracks checkbox toggles", () => {
    const { button, input } = setupForm(
      '<input type="checkbox" name="agree" /><button type="submit">Save</button>',
    )

    render()
    expect(button.disabled).toBe(true)

    input.checked = true
    fire(input, "change")

    expect(button.disabled).toBe(false)
  })

  it("re-bases the baseline from lastSubmittedFormValues", () => {
    const { button, input } = setupForm(
      '<input name="name" /><button type="submit">Save</button>',
    )

    const { rerender } = render()
    input.value = "hello"
    fire(input, "input")
    expect(button.disabled).toBe(false)

    const submitted = new FormData()
    submitted.append("name", "hello")
    rerender({ lastSubmittedFormValues: submitted })

    // The submitted value is now the baseline, so "hello" is no longer a change.
    expect(button.disabled).toBe(true)
  })
})
