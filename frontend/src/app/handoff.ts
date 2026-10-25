export interface MentorHandoff {
  code: string
  question?: string
}

let pending: MentorHandoff | null = null
let active: MentorHandoff | null = null

export function setHandoff(value: MentorHandoff) {
  pending = value
}

export function peekHandoff(): MentorHandoff | null {
  return pending
}

export function clearHandoff() {
  pending = null
}

export function setActiveLessonHandoff(value: MentorHandoff | null) {
  active = value
}

export function getActiveLessonHandoff(): MentorHandoff | null {
  return active
}
