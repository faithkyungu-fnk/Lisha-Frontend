import Button from '../src/components/ui/Button'
import Loading from '../src/components/ui/Loading'
import LoadingShelf from '../src/components/ui/LoadingShelf'
import ShelfMessage from '../src/components/ui/ShelfMessage'
import Section from './Section'
import Themes from './Themes'

export default function StateSection() {
  return (
    <Section
      title="Empty, loading and error"
      note="Loading is a seam being sewn. Products get an empty shelf with blank tags, so the page does not jump when they arrive."
    >
      <Themes>
        <ShelfMessage
          title="Your cart is empty"
          art="/brand/basket.svg"
          actions={<Button to="/shop">Go to the shop</Button>}
        >
          Add feed, seeds or tools and they will show here.
        </ShelfMessage>
        <ShelfMessage
          problem
          title="The products didn’t load"
          art="/brand/cow.svg"
          actions={
            <>
              <Button>Try again</Button>
              <Button look="outline" href="tel:+254704158848">Call the shop</Button>
            </>
          }
        >
          Check your connection and try again. You can also call us and order that way.
        </ShelfMessage>
        <Loading>Loading your bookings</Loading>
        <LoadingShelf />
      </Themes>
    </Section>
  )
}
