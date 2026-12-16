/**
 * `medusa exec` refuses `--options` after the script: flags are passed as
 * plain words (`medusa exec ./script.ts without-test-payment`). Both forms are
 * accepted here.
 */
export const hasFlag = (args: string[] | undefined, flag: string) =>
  (args ?? []).some((arg) => arg.replace(/^-+/, "") === flag)
