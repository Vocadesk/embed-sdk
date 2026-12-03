// Fire the CallCat event plus the legacy "vocadesk:" twin, so listeners on pages
// embedded with older snippets keep working.
export function dispatchBoth(host: Element, name: string, init: CustomEventInit): void {
  host.dispatchEvent(new CustomEvent(`callcat:${name}`, init));
  host.dispatchEvent(new CustomEvent(`vocadesk:${name}`, init));
}
