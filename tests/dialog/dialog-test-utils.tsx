import { type ComponentProps, type ReactNode, createRef } from "react";

import { render } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Dialog } from "../../src";
import * as supportModule from "../../src/utils/supports";

type RenderDialogOptions = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerAsChild?: boolean;
  closeAsChild?: boolean;
  triggerClassName?: string;
  contentClassName?: string;
  triggerProps?: Partial<ComponentProps<typeof Dialog.Trigger>>;
  contentProps?: Partial<ComponentProps<typeof Dialog.Content>>;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
};

export function mockDialogSupport(supported: boolean) {
  return vi.spyOn(supportModule, "supportsDialog").mockReturnValue(supported);
}

export function renderDialog(options: RenderDialogOptions = {}) {
  const onOpenChange = options.onOpenChange ?? vi.fn();
  const triggerRef = createRef<HTMLElement>();
  const contentRef = createRef<HTMLElement>();

  const result = render(
    <Dialog
      defaultOpen={options.defaultOpen}
      open={options.open}
      onOpenChange={onOpenChange}
    >
      <Dialog.Trigger
        ref={triggerRef}
        asChild={options.triggerAsChild}
        className={options.triggerClassName}
        {...options.triggerProps}
      >
        {options.triggerAsChild ? (
          <button
            className="custom-trigger"
            data-testid="custom-trigger"
            type="button"
          >
            Open Dialog
          </button>
        ) : (
          "Open Dialog"
        )}
      </Dialog.Trigger>

      <Dialog.Content
        ref={contentRef}
        className={options.contentClassName}
        data-testid="dialog-content"
        {...options.contentProps}
      >
        {options.title === undefined ? (
          <Dialog.Title>My Dialog</Dialog.Title>
        ) : (
          options.title
        )}
        {options.description === undefined ? (
          <Dialog.Description>Example dialog content</Dialog.Description>
        ) : (
          options.description
        )}
        <div>{options.children ?? "Body copy"}</div>
        <Dialog.Close asChild={options.closeAsChild}>
          {options.closeAsChild ? (
            <button
              className="custom-close"
              data-testid="custom-close"
              type="button"
            >
              Close Dialog
            </button>
          ) : (
            "Close Dialog"
          )}
        </Dialog.Close>
      </Dialog.Content>
    </Dialog>
  );

  return {
    ...result,
    user: userEvent.setup(),
    onOpenChange,
    triggerRef,
    contentRef
  };
}

export async function openDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    document.querySelector('[data-testid="custom-trigger"]') ??
      (document.querySelector("button[aria-controls]") as Element)
  );
}

export async function closeDialog(user: ReturnType<typeof userEvent.setup>) {
  await user.click(
    document.querySelector('[data-testid="custom-close"]') ??
      (document.querySelector("button:not([aria-controls])") as Element)
  );
}

export function getDialogElements() {
  return {
    trigger:
      document.querySelector('[data-testid="custom-trigger"]') ??
      document.querySelector("button[aria-controls]"),
    content: document.querySelector('[role="dialog"]'),
    close:
      document.querySelector('[data-testid="custom-close"]') ??
      document.querySelector("button:not([aria-controls])")
  };
}
