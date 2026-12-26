/** Goes to another address, which takes the place of this one in the history. In a file of its own, because tests cannot navigate. */
export function leaveFor(url: string): void {
  window.location.replace(url);
}
