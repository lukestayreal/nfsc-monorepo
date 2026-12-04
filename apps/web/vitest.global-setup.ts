// Pin a non-UTC zone so date tests catch local-time formatting regressions.
// Set in the parent process before workers are spawned so they inherit it.
export default function setup() {
  process.env.TZ = 'America/Los_Angeles'
}
