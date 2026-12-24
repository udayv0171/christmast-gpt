export default function Greeting({ isChristmasMode }: { isChristmasMode: boolean }) {
  return (
    <h1>
      <span aria-hidden={isChristmasMode}>Hey, Uday. Ready to dive in?</span>
      <span aria-hidden={!isChristmasMode}>Make a wish.</span>
    </h1>
  )
}
