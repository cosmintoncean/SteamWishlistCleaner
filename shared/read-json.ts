/**
 * Reads a reply as JSON. When a web page comes back instead (a sign-in page, a redirect
 * or an error page), say so in plain words rather than showing a parser message.
 */
export async function readJson(res: { json(): Promise<any> }, what: string): Promise<any> {
  try {
    return await res.json();
  } catch {
    throw new Error(`${what} returned a web page instead of data.`);
  }
}
