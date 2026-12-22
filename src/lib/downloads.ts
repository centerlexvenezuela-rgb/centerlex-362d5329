/** Only web download destinations are accepted; scripts and local schemes are rejected. */
export function downloadUrl(value: string): string {
  const input = value.trim();
  if (!input) return "";
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(input) ? input : `https://${input}`);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch { return ""; }
}
