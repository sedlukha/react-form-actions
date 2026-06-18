"use client"

import { toast } from "sonner"

import {
  type FormToastAdapter,
  type ToastOptions,
  createFormToast,
} from "../use-form-show-toast/index.js"

// Wrap sonner's `toast` so it matches the adapter type exactly. The shapes are
// already compatible; this wrapper keeps the public type stable even if sonner
// changes its own signatures.
const sonnerAdapter: FormToastAdapter = {
  error: (message, options?: ToastOptions) => {
    toast.error(message, options)
  },
  success: (message, options?: ToastOptions) => {
    toast.success(message, options)
  },
}

// Ready-to-use hook for projects that use sonner. No setup needed:
//
//   import { useFormShowToast } from "react-form-actions/sonner"
export const useFormShowToast = createFormToast(sonnerAdapter)
