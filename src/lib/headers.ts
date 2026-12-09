/**
 * Reads a Cloudflare Pages `_headers` file: a path line, then indented "Name: value" lines.
 * Used by the tests and by the local preview, so both check the same rules the live site gets.
 */
export function parseHeadersFile(text: string) {
  const rules: Record<string, Record<string, string>> = {}
  let current: Record<string, string> | null = null
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue
    if (!/^\s/.test(raw)) {
      current = rules[raw.trim()] = {}
      continue
    }
    const at = raw.indexOf(':')
    if (current && at > 0) current[raw.slice(0, at).trim()] = raw.slice(at + 1).trim()
  }
  return rules
}
