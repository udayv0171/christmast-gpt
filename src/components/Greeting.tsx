export default function Greeting({ isChristmasMode }: { isChristmasMode: boolean }) {
  if (isChristmasMode) return null
  return (
    <h1>
      <span>Hey, Uday. Ready to dive in?</span>
    </h1>
  )
}
