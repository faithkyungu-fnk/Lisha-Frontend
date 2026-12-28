// Shows the same thing twice, in light and in dark.
// data-theme works on any element, not only on the whole page.
export default function Themes({ children }) {
  return (
    <div className="spec-themes">
      {['light', 'dark'].map((theme) => (
        <div key={theme} className="spec-theme" data-theme={theme}>
          <h3 className="ds-h3">{theme === 'light' ? 'Light' : 'Dark'}</h3>
          {children}
        </div>
      ))}
    </div>
  )
}
