"use client"

import type { ReactNode } from "react"
import { useEffect, useRef } from "react"

// Options passed to a toast call. Kept small on purpose so any toast library
// can accept them.
export type ToastOptions = { duration?: number }

// The shape your toast library must provide. `sonner` and `react-hot-toast`
// already match this, so their `toast` object can be passed as is.
export interface FormToastAdapter {
  error: (message: ReactNode, options?: ToastOptions) => void
  success: (message: ReactNode, options?: ToastOptions) => void
}

// The action state this hook reads. It is meant to be the state returned by
// `useActionState`. `status` follows HTTP codes: 200 means success.
export type FormToastState = {
  [key: string]: unknown
  message: ReactNode
  status?: number
  toastDuration?: number
}

export type UseFormShowToastArgs = {
  onError?: () => void
  onSuccess?: (open?: boolean) => void
  state?: FormToastState
  withErrorToast: boolean
  withSuccessToast: boolean
}

export type UseFormShowToast = (args: UseFormShowToastArgs) => null

const ERROR_DURATION = Number.POSITIVE_INFINITY
const SUCCESS_DURATION = 3000
const SUCCESS_STATUS = 200

// Build a `useFormShowToast` hook bound to your toast library.
//
// Call this once and export the result, then reuse it across your forms:
//
//   import { toast } from "sonner"
//   export const useFormShowToast = createFormToast(toast)
//
// The hook watches the action `state` and fires a success or error toast when
// the status changes. It also calls `onSuccess` / `onError` on each transition.
export const createFormToast = (
  adapter: FormToastAdapter,
): UseFormShowToast => {
  return function useFormShowToast({
    onError,
    onSuccess,
    state,
    withErrorToast,
    withSuccessToast,
  }: UseFormShowToastArgs) {
    // Hold callbacks in refs so consumers can pass inline arrows without
    // triggering effect re-runs (which previously caused setState loops when
    // `onSuccess` closed an overlay whose state lives in a parent context).
    const onSuccessRef = useRef(onSuccess)
    const onErrorRef = useRef(onError)

    useEffect(() => {
      onSuccessRef.current = onSuccess
      onErrorRef.current = onError
    })

    // Consumers often build `state` as `{ ...prevState, message: derived }`,
    // which is a fresh object every render. Without a content guard the effect
    // below would re-fire each render — and when `onSuccess` closes an overlay
    // (writing to a parent context the form subscribes to), the re-render flips
    // `state` again, ending in "Maximum update depth exceeded". Compare what we
    // care about (status + message identity) so the effect runs once per real
    // transition.
    const lastHandledRef = useRef<{
      message?: ReactNode
      status?: number
    }>({})

    useEffect(() => {
      const status = state?.status
      const message = state?.message

      // No result yet. `status` is 0 (or missing) before the first submit, so
      // there is nothing to react to. Acting here would fire a toast or, worse,
      // call `onSuccess` / `onError` on mount.
      if (!status) {
        return
      }

      if (
        status === lastHandledRef.current.status &&
        message === lastHandledRef.current.message
      ) {
        return
      }
      lastHandledRef.current = { message, status }

      if (status === SUCCESS_STATUS) {
        if (withSuccessToast && message) {
          adapter.success(message, {
            duration: state?.toastDuration ?? SUCCESS_DURATION,
          })
        }

        onSuccessRef.current?.()
        return
      }

      if (withErrorToast && message) {
        adapter.error(message, {
          duration: state?.toastDuration ?? ERROR_DURATION,
        })
      }

      onErrorRef.current?.()
      // `adapter` comes from the `createFormToast` closure and never changes,
      // but list it so the exhaustive-deps rule is satisfied.
    }, [adapter, state, withErrorToast, withSuccessToast])

    return null
  }
}
