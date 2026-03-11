import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { mockDialogSupport, renderDialog } from "./dialog-test-utils";

describe.each([
  { label: "native", supported: true },
  { label: "fallback", supported: false }
])("Dialog asChild and refs ($label)", ({ supported }) => {
  afterEach(() => {
    cleanup();
  });

  it("supports asChild on the trigger while preserving the custom element", async () => {
    const support = mockDialogSupport(supported);
    const { user } = renderDialog({ triggerAsChild: true });

    const trigger = screen.getByTestId("custom-trigger");
    expect(trigger.tagName).toBe("BUTTON");
    expect(trigger).toHaveClass("custom-trigger");

    await user.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    support.mockRestore();
  });

  it("supports asChild on the close control", async () => {
    const support = mockDialogSupport(supported);
    const { user } = renderDialog({ defaultOpen: true, closeAsChild: true });

    const close = screen.getByTestId("custom-close");
    expect(close.tagName).toBe("BUTTON");
    expect(close).toHaveClass("custom-close");

    await user.click(close);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("runs both consumer and internal click handlers for asChild triggers", async () => {
    const support = mockDialogSupport(supported);
    const onClick = vi.fn();
    const { user } = renderDialog({
      triggerAsChild: true,
      triggerProps: { onClick }
    });

    await user.click(screen.getByTestId("custom-trigger"));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    support.mockRestore();
  });

  it("forwards refs to the trigger and content", async () => {
    const support = mockDialogSupport(supported);
    const { user, triggerRef, contentRef } = renderDialog();

    expect(triggerRef.current).toBeInstanceOf(HTMLElement);
    expect(contentRef.current).toBeNull();

    await user.click(screen.getByRole("button", { name: "Open Dialog" }));

    expect(contentRef.current).toBeInstanceOf(HTMLElement);

    support.mockRestore();
  });
});
