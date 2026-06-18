"use client"

import type { RefObject } from "react"
import { useEffect } from "react"

type UsePreventFormResetArgs = { forceDisabled?: boolean } & (
  | { formId: string; formRef?: never }
  | { formId?: never; formRef: RefObject<HTMLFormElement | null> }
)

// Stop a form from resetting after the action runs.
//
// React resets an uncontrolled form once a Server Action returns. That wipes
// user input on every submit. This hook listens for the `reset` event and
// cancels it, so the typed values stay in place.
//
// Pass either `formId` (the form's id attribute) or `formRef` (a ref to the
// form element). Set `forceDisabled` to turn the hook off.
export const usePreventFormReset = ({
  forceDisabled,
  formId,
  formRef,
}: UsePreventFormResetArgs) => {
  useEffect(() => {
    if (forceDisabled) {
      return
    }

    const watchReset = (event: Event) => {
      event.preventDefault()
    }

    const form = formRef
      ? formRef.current
      : (document.getElementById(formId) as HTMLFormElement | null)

    form?.addEventListener("reset", watchReset)

    return () => {
      form?.removeEventListener("reset", watchReset)
    }
  }, [forceDisabled, formId, formRef])

  return null
}
