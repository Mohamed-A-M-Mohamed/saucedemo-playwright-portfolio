import { test } from '@playwright/test';

/**
 * Wraps a page-object method in a named Playwright step.
 * Use {0}, {1} ... in the text to insert the method's arguments.
 * Without text, the step is named "ClassName.method".
 */
export function step(template?: string) {
  return function <This, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
  ) {
    return function replacement(this: This, ...args: Args): Promise<Return> {
      const name = template
        ? template.replace(/\{(\d+)\}/g, (_match, index) => String(args[Number(index)]))
        : `${(this as object).constructor.name}.${String(context.name)}`;
      return test.step(name, async () => target.call(this, ...args));
    };
  };
}
