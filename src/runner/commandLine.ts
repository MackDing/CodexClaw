export type CommandPrefix = readonly string[];
export type CommandPrefixList = readonly CommandPrefix[];

export function parseCommandLine(value = ""): string[] {
  const args: string[] = [];
  let current = "";
  let started = false;
  let quote: string | null = null;

  for (const char of String(value)) {
    if (quote) {
      if (char === quote) quote = null;
      else current += char;
    } else if (char === '"' || char === "'") {
      quote = char;
      started = true;
    } else if (/\s/.test(char)) {
      if (started) args.push(current);
      current = "";
      started = false;
    } else {
      current += char;
      started = true;
    }
  }

  if (started) args.push(current);
  return args;
}

export function hasForbiddenShellSyntax(value = ""): boolean {
  const raw = String(value);
  return /[;&|<>`]/.test(raw) || /\$\(/.test(raw) || /[\r\n]/.test(raw);
}

export function matchesAllowedCommandPrefix(
  argv: readonly string[] | null | undefined,
  allowedPrefixes: CommandPrefixList
): boolean {
  if (!Array.isArray(argv) || !argv.length) return false;

  return allowedPrefixes.some((prefix) => {
    if (
      !Array.isArray(prefix) ||
      !prefix.length ||
      prefix.length > argv.length
    ) {
      return false;
    }

    return prefix.every((token, index) => argv[index] === token);
  });
}
