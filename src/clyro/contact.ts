export const contactDestination = "https://formsubmit.co/ajax/contato@clyrolabs.tech";
export function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
export function submissionSucceeded(httpOk: boolean, result: unknown): boolean {
  if (!httpOk || typeof result !== "object" || result === null || !("success" in result)) return false;
  return result.success === true || result.success === "true";
}
