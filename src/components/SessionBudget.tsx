import { useState, useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import { studioDraft } from '../lib/handoff'
import { pricingTiers } from '../lib/data'

const durations = [2, 3, 4, 5]
const subscribe = () => () => {}
const hourly = Number(pricingTiers[0].price.slice(1))

/** Quote only the published, undiscounted window. No payment or booking is made. */
export default function SessionBudget() {
  // A cold navigation can paint the quote before the route's JS is ready.
  const interactive = useSyncExternalStore(subscribe, () => true, () => false)
  const [hours, setHours] = useState(2)
  const block = hours >= 5
  const estimate = hourly * hours
  const duration = block ? '5+ hours' : hours + ' hours'
  const request = studioDraft('Recording + Mixing · ' + duration, [
    'I’d like to book ' + duration + ' of Recording + Mixing.',
    'Project: ', 'Preferred dates: ', 'Deadline: ',
    ...(block ? ['Could you include your current block rate?'] : []),
  ])
  return (
    <section className="session-budget" aria-labelledby="budget-heading">
      <div>
        <h2 id="budget-heading">How much studio time?</h2>
        <p>Recording + Mixing is ${hourly} an hour. The minimum is two hours.</p>
        <div className="budget-hours" role="group" aria-label="Recording time" aria-busy={!interactive}>
          {durations.map(h => (
            <button key={h} disabled={!interactive} type="button" data-rate="hourly" data-hours={h} aria-pressed={h === hours} aria-controls="budget-total" onClick={() => setHours(h)}>
              {h}{h === 5 ? '+' : ''} hrs
            </button>
          ))}
        </div>
      </div>
      <div>
        <div role="status" aria-atomic="true" id="budget-total">
          <strong>{block ? 'Block rate' : '$' + estimate}</strong>
          <p>{block
            ? 'Discounts start at five hours. Ask the studio for the rate for your dates.'
            : 'Estimated session cost before extras. The 50% deposit would be $' + estimate / 2 + ', included in the total.'}</p>
        </div>
        <a className="journey-link" href={request} data-legacy-event="booking_start" data-rate="hourly" data-hours={hours}>
          Ask about {duration}
        </a>
        <Link className="journey-link" to="/terms">Read booking terms</Link>
      </div>
    </section>
  )
}
