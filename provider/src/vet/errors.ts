/** Engine-level failures that are the target's fault, not an internal bug. */
export class VetTargetError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'VetTargetError'
  }
}
