// Something is on its way. Say what: "Loading your bookings".
export default function Loading({ children }) {
  return (
    <p className="ds-loading" role="status">
      {children}
    </p>
  )
}
