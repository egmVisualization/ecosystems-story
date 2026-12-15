import { useEffect, useRef, useState } from 'react'

// Reports which step card is crossing a line partway down the screen.
// Give each card `ref={stepRef(i)}` and `data-step={i}`.
export function useActiveStep(stepCount) {
  const cards = useRef([])
  const [active, setActive] = useState(0)

  useEffect(() => {
    // The browser's IntersectionObserver calls back when a card crosses the line.
    // rootMargin shrinks the watched area to a thin band 60% of the way down the screen.
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setActive(Number(entry.target.dataset.step))
        })
      },
      { rootMargin: '-60% 0px -40% 0px' }
    )
    cards.current.forEach(card => card && observer.observe(card))
    return () => observer.disconnect()
  }, [stepCount])

  const stepRef = index => element => { cards.current[index] = element }
  return [active, stepRef]
}
