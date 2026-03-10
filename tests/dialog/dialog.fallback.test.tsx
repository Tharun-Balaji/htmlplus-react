import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  closeDialog,
  mockDialogSupport,
  openDialog,
  renderDialog
} from "./dialog-test-utils";

describe("Dialog fallback mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the fallback path instead of a native dialog", async () => {
    const support = mockDialogSupport(false);
    const { user, container } = renderDialog({
      contentClassName: "fallback-content"
    });

    await openDialog(user);

    const dialog = screen.getByRole("dialog");
    expect(dialog.tagName).toBe("DIV");
    expect(dialog).toHaveAttribute("data-dialog-mode", "fallback");
    expect(container.querySelector("dialog")).toBeNull();
    expect(dialog).toHaveClass("fallback-content");

    support.mockRestore();
  });

  it("uses the same trigger and close API as native mode", async () => {
    const support = mockDialogSupport(false);
    const { user } = renderDialog();

    await openDialog(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await closeDialog(user);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("closes on outside interaction when the fallback is open", async () => {
    const support = mockDialogSupport(false);
    const { user } = renderDialog({ defaultOpen: true });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.click(document.body);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("closes on escape in fallback mode", async () => {
    const support = mockDialogSupport(false);
    const { user } = renderDialog({ defaultOpen: true });

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("preserves accessibility relationships in fallback mode", async () => {
    const support = mockDialogSupport(false);
    const { user } = renderDialog();

    await openDialog(user);

    const dialog = screen.getByRole("dialog");
    const title = screen.getByText("My Dialog");
    const description = screen.getByText("Example dialog content");

    expect(dialog).toHaveAttribute("aria-labelledby", title.id);
    expect(dialog).toHaveAttribute("aria-describedby", description.id);

    support.mockRestore();
  });

  it("allows close behavior to be requested through a dismiss event contract", () => {
    const support = mockDialogSupport(false);
    const { onOpenChange } = renderDialog({ defaultOpen: true });

    fireEvent.keyDown(document, { key: "Escape" });

    expect(onOpenChange).toHaveBeenCalledWith(false);

    support.mockRestore();
  });
});
