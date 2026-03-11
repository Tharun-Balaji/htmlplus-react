import { cleanup, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { mockDialogSupport, renderDialog } from "./dialog-test-utils";

describe.each([
  { label: "native", supported: true },
  { label: "fallback", supported: false }
])("Dialog accessibility ($label)", ({ supported }) => {
  afterEach(() => {
    cleanup();
  });

  it("opens through keyboard interaction on the trigger", async () => {
    const support = mockDialogSupport(supported);
    const { user } = renderDialog();

    await user.tab();
    expect(screen.getByRole("button", { name: "Open Dialog" })).toHaveFocus();

    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    support.mockRestore();
  });

  it("exposes the title as the accessible name", () => {
    const support = mockDialogSupport(supported);
    renderDialog({ defaultOpen: true });

    expect(
      screen.getByRole("dialog", { name: "My Dialog" })
    ).toBeInTheDocument();

    support.mockRestore();
  });

  it("keeps closed content hidden from role queries", () => {
    const support = mockDialogSupport(supported);
    renderDialog();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("returns focus to the trigger after close", async () => {
    const support = mockDialogSupport(supported);
    const { user } = renderDialog({ defaultOpen: true });
    const trigger = screen.getByRole("button", { name: "Open Dialog" });

    await user.click(screen.getByRole("button", { name: "Close Dialog" }));

    expect(trigger).toHaveFocus();

    support.mockRestore();
  });

  it("keeps the close control reachable and labeled", () => {
    const support = mockDialogSupport(supported);
    renderDialog({ defaultOpen: true });

    expect(
      screen.getByRole("button", { name: "Close Dialog" })
    ).toBeInTheDocument();

    support.mockRestore();
  });
});
