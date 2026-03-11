import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Dialog } from "../../src";

import { mockDialogSupport } from "./dialog-test-utils";

describe("Dialog exports", () => {
  it("exports the full compound API", () => {
    expect(Dialog).toBeDefined();
    expect(Dialog.Trigger).toBeDefined();
    expect(Dialog.Content).toBeDefined();
    expect(Dialog.Title).toBeDefined();
    expect(Dialog.Description).toBeDefined();
    expect(Dialog.Close).toBeDefined();
  });

  it("accepts children on the root and subcomponents", () => {
    const support = mockDialogSupport(true);

    render(
      <Dialog defaultOpen>
        <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        <Dialog.Content className="dialog-shell">
          <Dialog.Title>API Contract</Dialog.Title>
          <Dialog.Description>
            Root and children render correctly.
          </Dialog.Description>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Content>
      </Dialog>
    );

    expect(
      screen.getByRole("button", { name: "Open Dialog" })
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("API Contract")).toBeInTheDocument();
    expect(
      screen.getByText("Root and children render correctly.")
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();

    support.mockRestore();
  });

  it("keeps the same API shape in native and fallback modes", () => {
    const nativeSupport = mockDialogSupport(true);
    const nativeKeys = Object.keys(Dialog).sort();
    nativeSupport.mockRestore();

    const fallbackSupport = mockDialogSupport(false);
    const fallbackKeys = Object.keys(Dialog).sort();
    fallbackSupport.mockRestore();

    expect(nativeKeys).toEqual(fallbackKeys);
    expect(nativeKeys).toEqual([
      "Close",
      "Content",
      "Description",
      "Title",
      "Trigger"
    ]);
  });
});
