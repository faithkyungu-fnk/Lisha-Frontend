import { useId } from 'react'
import { Search } from 'lucide-react'

// label: what it searches. It is read aloud, and shown until someone types.
export default function SearchBox({ label, ...rest }) {
  const id = useId()

  return (
    <div className="ds-search">
      <Search size={22} aria-hidden="true" />
      <label className="ds-hidden" htmlFor={id}>
        {label}
      </label>
      <input id={id} type="search" placeholder={label} {...rest} />
    </div>
  )
}
