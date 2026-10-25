import { setHandoff } from '../app/handoff'

export default function AskMentorButton({ code, question }: { code: string; question?: string }) {
  return (
    <button
      type="button"
      className="mentor-button"
      onClick={() => {
        setHandoff(question ? { code, question } : { code })
        window.location.hash = '#assistant'
      }}
    >
      Ask the mentor about this
    </button>
  )
}
