import {
  Plane, MapPin, Camera, Compass, Mountain, Globe,
  Ship, Landmark, Tent, Map, Sun, Luggage,
} from 'lucide-react'

// Endless scrolling strip of travel icons and destinations.
// The list is rendered twice so the loop is seamless.
const items = [
  { Icon: Plane, label: 'Dhaka' },
  { Icon: Landmark, label: 'Rome' },
  { Icon: Camera, label: 'Stories' },
  { Icon: Mountain, label: 'Adventure' },
  { Icon: Ship, label: 'Coasts' },
  { Icon: Compass, label: 'Explore' },
  { Icon: Globe, label: 'Cultures' },
  { Icon: Tent, label: 'Outdoors' },
  { Icon: Map, label: 'Journeys' },
  { Icon: Sun, label: 'Summer' },
  { Icon: Luggage, label: 'On the road' },
  { Icon: MapPin, label: 'Next stop' },
]

export default function TravelMarquee() {
  const row = (hidden: boolean) => (
    <ul className="awb-marquee-row" aria-hidden={hidden || undefined}>
      {items.map(({ Icon, label }) => (
        <li key={label} className="flex items-center gap-2 px-6 text-sm text-muted-foreground whitespace-nowrap">
          <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
          <span className="font-mono uppercase tracking-widest">{label}</span>
        </li>
      ))}
    </ul>
  )
  return (
    <div className="awb-marquee border-y border-border/50 py-4" role="presentation">
      <div className="awb-marquee-track">
        {row(false)}
        {row(true)}
      </div>
    </div>
  )
}
