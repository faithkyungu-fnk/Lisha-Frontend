import { Link } from 'react-router-dom'
import { MessageCircle, Phone, User } from 'lucide-react'
import Button from '../src/components/ui/Button'
import CartLink from '../src/components/ui/CartLink'
import Logo from '../src/components/ui/Logo'
import SiteMenu from '../src/components/ui/SiteMenu'
import Section from './Section'

// An item with groups opens a panel. The rest go straight to a page.
const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  {
    label: 'Services and training',
    pages: ['/services', '/training'],
    groups: [
      {
        title: 'Farmer training',
        links: [
          { to: '/training#sessions', label: 'Upcoming sessions' },
          { to: '/training#join', label: 'Register' },
        ],
      },
      {
        title: 'Veterinary',
        links: [
          { to: '/services#visits', label: 'Farm visits' },
          { to: '/services', label: 'Animal health' },
        ],
      },
      {
        title: 'Livestock',
        links: [
          { to: '/shop', label: 'Feeds and supplements' },
          { to: '/services#livestock', label: 'Husbandry advice' },
        ],
      },
      {
        title: 'Crop protection',
        links: [
          { to: '/shop?animal=crops', label: 'Crop products' },
          { to: '/services#crops', label: 'Crop management' },
        ],
      },
    ],
  },
  {
    label: 'Help',
    pages: ['/faq', '/contact'],
    groups: [
      {
        links: [
          { to: '/faq', label: 'FAQ' },
          { to: '/contact', label: 'Contact us' },
        ],
      },
    ],
  },
  { to: '/about', label: 'About' },
]

const PHONE_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/services', label: 'Services' },
  { to: '/training', label: 'Training' },
  { to: '/faq', label: 'Help' },
  { to: '/contact', label: 'Contact' },
  { to: '/about', label: 'About' },
  { to: '/login', label: 'Your account' },
]

export default function MenuSection() {
  return (
    <Section
      title="Menu"
      note="A rounded bar that floats over the page, orange in both themes. The page you are on is white. An item with an arrow opens a panel. On a narrow screen every page is in one list, with the ways to reach the shop at the bottom. Press the links to try it."
    >
      <div className="ds-bar">
        <Logo on="orange" height={40} />
        <div className="ds-bar-end">
          <Link to="/login" className="ds-bar-icon ds-wide-only" aria-label="Your account">
            <User size={24} aria-hidden="true" />
          </Link>
          <CartLink count={3} />
        </div>
        <SiteMenu links={LINKS} phoneLinks={PHONE_LINKS}>
          <Button look="ink" href="tel:+254704158848">
            <Phone size={20} aria-hidden="true" />
            Call 0704 158848
          </Button>
          <Button look="ink" href="https://wa.me/254704158848">
            <MessageCircle size={20} aria-hidden="true" />
            WhatsApp
          </Button>
        </SiteMenu>
      </div>
    </Section>
  )
}
