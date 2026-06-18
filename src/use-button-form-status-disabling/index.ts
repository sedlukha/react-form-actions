"use client"

import { useCallback, useEffect, useRef } from "react"

type UseButtonFormStatusDisablingArgs = {
  formId: string
  isPending?: boolean
  lastSubmittedFormValues?: FormData
}

// Keep the submit button disabled until the form is both changed and valid.
//
// How it works:
// - Find the form by `formId`.
// - Read the current form values.
// - Compare them with the values from the last submit (or the first render).
// - Check native form validity.
// - Find the submit button and enable or disable it.
//
// The button is disabled while the action is pending, while the form has no
// changes, or while the form is invalid.
export const useButtonFormStatusDisabling = ({
  formId,
  isPending = false,
  lastSubmittedFormValues,
}: UseButtonFormStatusDisablingArgs) => {
  const initialFormValues = useRef<null | Record<string, unknown>>(null)

  // Read the current values and toggle the submit button to match.
  const checkIfChanged = useCallback(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null

    if (!(form && initialFormValues.current)) {
      return
    }

    const currentFormData = new FormData(form)

    const currentValues: Record<string, unknown> = {}

    for (const [key, value] of currentFormData.entries()) {
      // Skip the hidden inputs that Next.js Server Actions add.
      if (!key?.startsWith("$ACTION") && value !== "on") {
        currentValues[key] = value
      }
    }

    // Add the live state of checkboxes and radios.
    const inputs = form.querySelectorAll<HTMLInputElement>(
      "input[type=checkbox], input[type=radio]",
    )

    for (const input of inputs) {
      currentValues[`__checked__${input.name}`] = String(input.checked)
    }

    const hasChanges = Object.keys(initialFormValues.current).some(
      (key) =>
        String(initialFormValues.current?.[key]) !== String(currentValues[key]),
    )

    const isValid = form.checkValidity()

    const button = form.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement | null

    const shouldDisable = isPending || !hasChanges || !isValid

    if (button && button.disabled !== shouldDisable) {
      button.disabled = shouldDisable
    }
  }, [formId, isPending])

  // Store the baseline values to compare against later.
  //
  // If `newFormData` is passed, use it as the baseline. Otherwise read the
  // current form values. Then run a check so the button reflects the new state.
  const updateInitialFormValues = useCallback(
    (newFormData?: FormData) => {
      const form = document.getElementById(formId) as HTMLFormElement | null

      if (!form) {
        return
      }

      const values: Record<string, unknown> = {}

      const formData = newFormData ?? new FormData(form)

      for (const [key, value] of formData.entries()) {
        // Skip the hidden inputs that Next.js Server Actions add.
        if (!key?.startsWith("$ACTION") && value !== "on") {
          values[key] = value
        }
      }

      // Store the state of checkboxes and radios too.
      const inputs = form.querySelectorAll<HTMLInputElement>(
        "input[type=checkbox], input[type=radio]",
      )

      for (const input of inputs) {
        values[`__checked__${input.name}`] = String(input.checked)
      }

      initialFormValues.current = values
      checkIfChanged()
    },
    [formId, checkIfChanged],
  )

  // The `input` event does not fire on Backspace or Delete in every browser,
  // so re-check on key up for those keys.
  const handleKeyUp = useCallback(
    (event: KeyboardEvent) => {
      if (event.key === "Backspace" || event.key === "Delete") {
        checkIfChanged()
      }
    },
    [checkIfChanged],
  )

  // Mirror the pending state onto the button right away.
  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null
    const button = form?.querySelector(
      'button[type="submit"]',
    ) as HTMLButtonElement | null

    if (button) {
      button.disabled = isPending
    }
  }, [formId, isPending])

  // Wire up the form listeners once and set the baseline values.
  useEffect(() => {
    const form = document.getElementById(formId) as HTMLFormElement | null

    if (!form) {
      return
    }

    updateInitialFormValues()

    form.addEventListener("input", checkIfChanged)
    form.addEventListener("change", checkIfChanged)
    form.addEventListener("keyup", handleKeyUp)

    return () => {
      form.removeEventListener("input", checkIfChanged)
      form.removeEventListener("change", checkIfChanged)
      form.removeEventListener("keyup", handleKeyUp)
    }
  }, [checkIfChanged, formId, handleKeyUp, updateInitialFormValues])

  // After a submit, reset the baseline to the values that were just sent.
  useEffect(() => {
    updateInitialFormValues(lastSubmittedFormValues)
  }, [lastSubmittedFormValues, updateInitialFormValues])

  return null
}
