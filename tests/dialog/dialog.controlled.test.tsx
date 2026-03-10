import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Dialog } from "../../src";

import { mockDialogSupport } from "./dialog-test-utils";

describe.each([
  { label: "native", supported: true },
  { label: "fallback", supported: false }
])("Dialog state management ($label)", ({ supported }) => {
  afterEach(() => {
    cleanup();
  });

  it("is closed by default in uncontrolled mode", () => {
    const support = mockDialogSupport(supported);

    render(
      <Dialog>
        <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>My Dialog</Dialog.Title>
          <Dialog.Description>Example dialog content</Dialog.Description>
          <Dialog.Close>Close Dialog</Dialog.Close>
        </Dialog.Content>
      </Dialog>
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    support.mockRestore();
  });

  it("supports defaultOpen in uncontrolled mode", () => {
    const support = mockDialogSupport(supported);

    render(
      <Dialog defaultOpen>
        <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>My Dialog</Dialog.Title>
          <Dialog.Description>Example dialog content</Dialog.Description>
          <Dialog.Close>Close Dialog</Dialog.Close>
        </Dialog.Content>
      </Dialog>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    support.mockRestore();
  });

  it("respects controlled closed state and only emits open change", async () => {
    const support = mockDialogSupport(supported);
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Dialog open={false} onOpenChange={onOpenChange}>
        <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>My Dialog</Dialog.Title>
          <Dialog.Description>Example dialog content</Dialog.Description>
          <Dialog.Close>Close Dialog</Dialog.Close>
        </Dialog.Content>
      </Dialog>
    );

    await user.click(screen.getByRole("button", { name: "Open Dialog" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenCalledWith(true);

    support.mockRestore();
  });

  it("renders as open in controlled mode and emits close requests", async () => {
    const support = mockDialogSupport(supported);
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    render(
      <Dialog open onOpenChange={onOpenChange}>
        <Dialog.Trigger>Open Dialog</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>My Dialog</Dialog.Title>
          <Dialog.Description>Example dialog content</Dialog.Description>
          <Dialog.Close>Close Dialog</Dialog.Close>
        </Dialog.Content>
      </Dialog>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close Dialog" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(onOpenChange).toHaveBeenCalledWith(false);

    support.mockRestore();
  });

  it("does not desynchronize callbacks when parent state is stale", async () => {
    const support = mockDialogSupport(supported);
    const onOpenChange = vi.fn();
    const user = userEvent.setup();

    function StaleParentDialog() {
      return (
        <Dialog open={false} onOpenChange={onOpenChange}>
          <Dialog.Trigger>Open Dialog</Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Title>My Dialog</Dialog.Title>
            <Dialog.Description>Example dialog content</Dialog.Description>
            <Dialog.Close>Close Dialog</Dialog.Close>
          </Dialog.Content>
        </Dialog>
      );
    }

    render(<StaleParentDialog />);

    await user.click(screen.getByRole("button", { name: "Open Dialog" }));
    await user.click(screen.getByRole("button", { name: "Open Dialog" }));

    expect(onOpenChange).toHaveBeenNthCalledWith(1, true);
    expect(onOpenChange).toHaveBeenNthCalledWith(2, true);

    support.mockRestore();
  });
});
