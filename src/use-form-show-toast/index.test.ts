import { renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  type FormToastAdapter,
  type FormToastState,
  createFormToast,
} from "./index.js"

const makeAdapter = () =>
  ({
    error: vi.fn(),
    success: vi.fn(),
  }) satisfies FormToastAdapter

describe("createFormToast / useFormShowToast", () => {
  let adapter: ReturnType<typeof makeAdapter>

  beforeEach(() => {
    adapter = makeAdapter()
  })

  it("shows a success toast and calls onSuccess on status 200", () => {
    const onSuccess = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    renderHook(() =>
      useFormShowToast({
        onSuccess,
        state: { message: "Saved", status: 200 },
        withErrorToast: true,
        withSuccessToast: true,
      }),
    )

    expect(adapter.success).toHaveBeenCalledWith("Saved", { duration: 3000 })
    expect(adapter.error).not.toHaveBeenCalled()
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it("shows an error toast and calls onError on a non-200 status", () => {
    const onError = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    renderHook(() =>
      useFormShowToast({
        onError,
        state: { message: "Boom", status: 500 },
        withErrorToast: true,
        withSuccessToast: true,
      }),
    )

    expect(adapter.error).toHaveBeenCalledWith("Boom", {
      duration: Number.POSITIVE_INFINITY,
    })
    expect(adapter.success).not.toHaveBeenCalled()
    expect(onError).toHaveBeenCalledTimes(1)
  })

  it("honors toastDuration from state", () => {
    const useFormShowToast = createFormToast(adapter)

    renderHook(() =>
      useFormShowToast({
        state: { message: "Saved", status: 200, toastDuration: 1000 },
        withErrorToast: true,
        withSuccessToast: true,
      }),
    )

    expect(adapter.success).toHaveBeenCalledWith("Saved", { duration: 1000 })
  })

  it("skips the toast when withSuccessToast is false but still calls onSuccess", () => {
    const onSuccess = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    renderHook(() =>
      useFormShowToast({
        onSuccess,
        state: { message: "Saved", status: 200 },
        withErrorToast: true,
        withSuccessToast: false,
      }),
    )

    expect(adapter.success).not.toHaveBeenCalled()
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it("does not re-fire when the same state is passed again (re-render)", () => {
    const onSuccess = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    const state: FormToastState = { message: "Saved", status: 200 }

    const { rerender } = renderHook(
      (props: { state: FormToastState }) =>
        useFormShowToast({
          onSuccess,
          state: props.state,
          withErrorToast: true,
          withSuccessToast: true,
        }),
      { initialProps: { state } },
    )

    // Same content, fresh wrapper object — must not fire again.
    rerender({ state: { ...state } })

    expect(adapter.success).toHaveBeenCalledTimes(1)
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })

  it("does nothing on the initial unsubmitted state (status 0)", () => {
    const onError = vi.fn()
    const onSuccess = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    renderHook(() =>
      useFormShowToast({
        onError,
        onSuccess,
        state: { message: "", status: 0 },
        withErrorToast: true,
        withSuccessToast: true,
      }),
    )

    expect(adapter.success).not.toHaveBeenCalled()
    expect(adapter.error).not.toHaveBeenCalled()
    expect(onError).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
  })

  it("fires once a real result arrives after the initial state", () => {
    const onSuccess = vi.fn()
    const useFormShowToast = createFormToast(adapter)

    const { rerender } = renderHook(
      (props: { state: FormToastState }) =>
        useFormShowToast({
          onSuccess,
          state: props.state,
          withErrorToast: true,
          withSuccessToast: true,
        }),
      { initialProps: { state: { message: "", status: 0 } } },
    )

    rerender({ state: { message: "Saved", status: 200 } })

    expect(adapter.success).toHaveBeenCalledWith("Saved", { duration: 3000 })
    expect(onSuccess).toHaveBeenCalledTimes(1)
  })
})
