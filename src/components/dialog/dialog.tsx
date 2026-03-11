import {
  Children,
  type ComponentPropsWithoutRef,
  type DialogHTMLAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
  type RefObject,
  cloneElement,
  createContext,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState
} from "react";

import { supportsDialog } from "../../utils/supports";

type DialogContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: "native" | "fallback";
  contentId: string;
  titleId: string;
  descriptionId: string;
  triggerRef: RefObject<HTMLElement | null>;
};

const DialogContext = createContext<DialogContextValue | null>(null);

function useDialogContext(name: string) {
  const context = useContext(DialogContext);

  if (!context) {
    throw new Error(`${name} must be used within Dialog`);
  }

  return context;
}

function composeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    }
  };
}

type SlotProps<T extends HTMLElement> = HTMLAttributes<T> & {
  children: ReactNode;
};

type SlotCloneProps<T extends HTMLElement> = HTMLAttributes<T> & {
  className?: string;
  ref?: Ref<T>;
};

function renderAsChild<T extends HTMLElement>(
  children: ReactNode,
  props: SlotProps<T>,
  ref?: Ref<T>
) {
  const child = Children.only(children) as ReactElement<SlotCloneProps<T>>;

  if (!isValidElement(child)) {
    throw new Error("`asChild` requires a single valid element child.");
  }

  const childProps = child.props;

  return cloneElement(child, {
    ...props,
    ...childProps,
    className: [props.className, childProps.className]
      .filter(Boolean)
      .join(" "),
    onClick: (event: React.MouseEvent<T>) => {
      props.onClick?.(event);
      childProps.onClick?.(event);
    },
    ref
  });
}

type DialogRootProps = {
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

function DialogRoot({
  children,
  open,
  defaultOpen = false,
  onOpenChange
}: DialogRootProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : uncontrolledOpen;
  const triggerRef = useRef<HTMLElement | null>(null);
  const contentId = useId();
  const titleId = useId();
  const descriptionId = useId();

  const setOpen = useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(nextOpen);
      }

      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange]
  );

  const context = useMemo<DialogContextValue>(
    () => ({
      open: currentOpen,
      setOpen,
      mode: supportsDialog() ? "native" : "fallback",
      contentId,
      titleId,
      descriptionId,
      triggerRef
    }),
    [contentId, currentOpen, descriptionId, setOpen, titleId]
  );

  return (
    <DialogContext.Provider value={context}>{children}</DialogContext.Provider>
  );
}

type ButtonLikeProps = ComponentPropsWithoutRef<"button"> & {
  asChild?: boolean;
};

const DialogTrigger = forwardRef<HTMLElement, ButtonLikeProps>(
  function DialogTrigger(
    { asChild, children, onClick, ...props },
    forwardedRef
  ) {
    const context = useDialogContext("Dialog.Trigger");
    const triggerProps: SlotProps<HTMLElement> = {
      ...props,
      children,
      "aria-controls": context.contentId,
      "aria-expanded": context.open,
      onClick: (event) => {
        onClick?.(event as never);
        context.setOpen(true);
      }
    };

    if (asChild) {
      return renderAsChild(
        children,
        triggerProps,
        composeRefs(forwardedRef, context.triggerRef)
      );
    }

    return (
      <button
        {...props}
        ref={composeRefs(forwardedRef, context.triggerRef as Ref<HTMLElement>)}
        type="button"
        aria-controls={context.contentId}
        aria-expanded={context.open}
        onClick={(event) => {
          onClick?.(event);
          context.setOpen(true);
        }}
      >
        {children}
      </button>
    );
  }
);

type ContentProps = HTMLAttributes<HTMLElement>;

const DialogContent = forwardRef<HTMLElement, ContentProps>(
  function DialogContent({ children, onKeyDown, ...props }, forwardedRef) {
    const context = useDialogContext("Dialog.Content");

    useEffect(() => {
      if (!context.open) {
        return;
      }

      const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          context.setOpen(false);
          context.triggerRef.current?.focus();
        }
      };

      const handleOutsideClick = (event: MouseEvent) => {
        const target = event.target as Node | null;
        const content = document.getElementById(context.contentId);

        if (content && target && !content.contains(target)) {
          context.setOpen(false);
          context.triggerRef.current?.focus();
        }
      };

      document.addEventListener("keydown", handleEscape);

      if (context.mode === "fallback") {
        document.addEventListener("mousedown", handleOutsideClick);
      }

      return () => {
        document.removeEventListener("keydown", handleEscape);
        document.removeEventListener("mousedown", handleOutsideClick);
      };
    }, [context]);

    useEffect(() => {
      if (context.open) {
        document.getElementById(context.contentId)?.focus();
      }
    }, [context.contentId, context.open]);

    if (!context.open) {
      return null;
    }

    if (context.mode === "native") {
      const nativeProps = props as DialogHTMLAttributes<HTMLDialogElement>;

      return (
        <dialog
          {...nativeProps}
          ref={forwardedRef as Ref<HTMLDialogElement>}
          id={context.contentId}
          role="dialog"
          aria-labelledby={context.titleId}
          aria-describedby={context.descriptionId}
          open
          tabIndex={-1}
          onCancel={(event) => {
            event.preventDefault();
            context.setOpen(false);
            context.triggerRef.current?.focus();
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event as React.KeyboardEvent<HTMLElement>);
            if (event.key === "Escape") {
              context.setOpen(false);
              context.triggerRef.current?.focus();
            }
          }}
        >
          {children}
        </dialog>
      );
    }

    return (
      <div
        {...props}
        ref={forwardedRef as Ref<HTMLDivElement>}
        id={context.contentId}
        role="dialog"
        data-dialog-mode="fallback"
        aria-labelledby={context.titleId}
        aria-describedby={context.descriptionId}
        tabIndex={-1}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key === "Escape") {
            context.setOpen(false);
            context.triggerRef.current?.focus();
          }
        }}
      >
        {children}
      </div>
    );
  }
);

type HeadingProps = ComponentPropsWithoutRef<"h2">;

const DialogTitle = forwardRef<HTMLHeadingElement, HeadingProps>(
  function DialogTitle(props, forwardedRef) {
    const context = useDialogContext("Dialog.Title");

    return <h2 {...props} ref={forwardedRef} id={context.titleId} />;
  }
);

type DescriptionProps = ComponentPropsWithoutRef<"p">;

const DialogDescription = forwardRef<HTMLParagraphElement, DescriptionProps>(
  function DialogDescription(props, forwardedRef) {
    const context = useDialogContext("Dialog.Description");

    return <p {...props} ref={forwardedRef} id={context.descriptionId} />;
  }
);

const DialogClose = forwardRef<HTMLElement, ButtonLikeProps>(
  function DialogClose({ asChild, children, onClick, ...props }, forwardedRef) {
    const context = useDialogContext("Dialog.Close");
    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
      onClick?.(event as never);
      context.setOpen(false);
      context.triggerRef.current?.focus();
    };

    if (asChild) {
      return renderAsChild(
        children,
        {
          ...props,
          children,
          onClick: handleClick
        },
        forwardedRef
      );
    }

    return (
      <button
        {...props}
        ref={forwardedRef as Ref<HTMLButtonElement>}
        type="button"
        onClick={(event) => {
          onClick?.(event);
          context.setOpen(false);
          context.triggerRef.current?.focus();
        }}
      >
        {children}
      </button>
    );
  }
);

export const Dialog = Object.assign(DialogRoot, {
  Trigger: DialogTrigger,
  Content: DialogContent,
  Title: DialogTitle,
  Description: DialogDescription,
  Close: DialogClose
});
