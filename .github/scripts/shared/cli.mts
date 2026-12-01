/** Value after `name` in the command line (`--out file`), or undefined when the flag is absent. */
export function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index === -1 ? undefined : process.argv[index + 1];
}

/** Like `argValue`, but a missing flag is an error. */
export function requiredArg(name: string): string {
  const value = argValue(name);
  if (!value) {
    throw new Error(`Missing ${name}`);
  }
  return value;
}
