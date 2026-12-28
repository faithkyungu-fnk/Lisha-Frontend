// "on" is the colour behind the logo: white, green or orange.
// Do not recolour it, stretch it or put it on a photo.
export default function Logo({ on = 'white', height = 48 }) {
  return (
    <img
      src={`/brand/logo-on-${on}.svg`}
      alt="Lisha Agrovet"
      width={Math.round((height * 1604) / 776)}
      height={height}
    />
  )
}
