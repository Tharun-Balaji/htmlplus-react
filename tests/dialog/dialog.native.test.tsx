import { cleanup, fireEvent, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import {
  closeDialog,
  mockDialogSupport,
  openDialog,
  renderDialog
} from "./dialog-test-utils";

describe("Dialog native mode", () => {
  afterEach(() => {
    cleanup();
  });

  it("does not render content before opening in uncontrolled mode", () => {
    const support = mockDialogSupport(true);
    renderDialog();

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("renders the content through a native dialog element", async () => {
    const support = mockDialogSupport(true);
    const { user, container } = renderDialog({
      contentClassName: "native-content"
    });

    await openDialog(user);

    const dialog = screen.getByRole("dialog");
    expect(dialog.tagName).toBe("DIALOG");
    expect(container.querySelector("dialog")).toBe(dialog);
    expect(dialog).toHaveClass("native-content");

    support.mockRestore();
  });

  it("opens and closes through the trigger and close controls", async () => {
    const support = mockDialogSupport(true);
    const { user } = renderDialog();

    await openDialog(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await closeDialog(user);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("closes when escape is pressed while the dialog is open", async () => {
    const support = mockDialogSupport(true);
    const { user } = renderDialog({ defaultOpen: true });

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("links title and description accessibly", async () => {
    const support = mockDialogSupport(true);
    const { user } = renderDialog();

    await openDialog(user);

    const dialog = screen.getByRole("dialog");
    const title = screen.getByText("My Dialog");
    const description = screen.getByText("Example dialog content");

    expect(dialog).toHaveAttribute("aria-labelledby", title.id);
    expect(dialog).toHaveAttribute("aria-describedby", description.id);

    support.mockRestore();
  });

  it("survives multiple open and close cycles without stale state", async () => {
    const support = mockDialogSupport(true);
    const { user } = renderDialog();

    await openDialog(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await closeDialog(user);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await openDialog(user);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    support.mockRestore();
  });

  it("does not leave stray dialog nodes after unmount", async () => {
    const support = mockDialogSupport(true);
    const { user, unmount, container } = renderDialog();

    await openDialog(user);
    expect(container.querySelector("dialog")).toBeTruthy();

    unmount();

    expect(document.querySelector("dialog")).toBeNull();

    support.mockRestore();
  });

  it("requests close on native cancel behavior", () => {
    const support = mockDialogSupport(true);
    const { onOpenChange, container } = renderDialog({ defaultOpen: true });

    const dialog = container.querySelector("dialog");
    expect(dialog).toBeTruthy();

    fireEvent(
      dialog as Element,
      new Event("cancel", { bubbles: true, cancelable: true })
    );

    expect(onOpenChange).toHaveBeenCalledWith(false);

    support.mockRestore();
  });
});
