import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import Button from './Button'
import Choices from './Choices'
import Dialog from './Dialog'
import SearchBox from './SearchBox'

// Search and categories. On a phone the categories open in a dialog.
export default function ShopToolbar({
  search,
  onSearch,
  categories,
  chosen,
  onChoose,
}) {
  const [open, setOpen] = useState(false)
  const chosenCategory = categories.find((category) => category.id === chosen)

  function chooseAndClose(id) {
    onChoose(id)
    setOpen(false)
  }

  return (
    <div className="ds-toolbar">
      <SearchBox
        label="Search products"
        value={search}
        onChange={(event) => onSearch(event.target.value)}
      />

      <Button look="outline" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <SlidersHorizontal size={20} aria-hidden="true" />
        <span className="ds-hidden">Category:</span>
        {chosenCategory.name}
      </Button>

      <Choices
        label="Category"
        options={categories}
        chosen={chosen}
        onChoose={onChoose}
      />

      <Dialog open={open} title="Choose a category" onClose={() => setOpen(false)}>
        <Choices
          label="Category"
          options={categories}
          chosen={chosen}
          onChoose={chooseAndClose}
        />
      </Dialog>
    </div>
  )
}
