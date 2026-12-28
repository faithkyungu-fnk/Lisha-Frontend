import { useState } from 'react'
import { Phone, Search } from 'lucide-react'
import Button from '../src/components/ui/Button'
import CartLink from '../src/components/ui/CartLink'
import Dialog from '../src/components/ui/Dialog'
import Logo from '../src/components/ui/Logo'
import SearchBox from '../src/components/ui/SearchBox'
import SiteMenu from '../src/components/ui/SiteMenu'
import WhatsAppIcon from '../src/components/ui/WhatsAppIcon'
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
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
  { to: '/login', label: 'Your account' },
]

export default function MenuSection() {
  const [searching, setSearching] = useState(false)

  return (
    <Section
      title="Menu"
      note="A rounded bar that floats over the page, green in both themes. The page you are on has a lighter patch behind it. An item with an arrow opens a panel, and search opens a dialog. On a narrow screen every page is in one list, with the ways to reach the shop at the bottom. Press the links to try it."
    >
      <div className="ds-bar">
        <Logo on="green" height={40} />
        <div className="ds-bar-end">
          <button
            type="button"
            className="ds-bar-icon ds-wide-only"
            aria-label="Search the shop"
            aria-haspopup="dialog"
            onClick={() => setSearching(true)}
          >
            <Search size={24} aria-hidden="true" />
          </button>
          <CartLink count={3} />
          <a className="ds-pill ds-wide-only" href="https://wa.me/254704158848">
            <WhatsAppIcon size={20} />
            WhatsApp
          </a>
        </div>
        <SiteMenu links={LINKS} phoneLinks={PHONE_LINKS}>
          <Button look="outline" href="tel:+254704158848">
            <Phone size={20} aria-hidden="true" />
            Call 0704 158848
          </Button>
          <Button look="outline" href="https://wa.me/254704158848">
            <WhatsAppIcon size={20} />
            WhatsApp
          </Button>
        </SiteMenu>
      </div>
      <Dialog open={searching} title="Search the shop" onClose={() => setSearching(false)}>
        <SearchBox label="Feeds, seeds, tools" />
      </Dialog>
    </Section>
  )
}
