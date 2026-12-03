
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const products = [
  { id: 1, url: 'https://cdn.dotpe.in/longtail/item_thumbnails/9121303/XZzIV8xC-800-800.webp' },
  { id: 2, url: 'https://bentleyseeds.com/cdn/shop/products/il_fullxfull.3167747039_1a27.jpg' },
  { id: 3, url: 'https://yaraconnect.apac.yaradigitallabs.io/OnlineShop/products/id/YaraMila_WINNER_50kg.jpg' },
  { id: 4, url: 'https://cpimg.tistatic.com/09987879/b/4/Organic-Compost..jpg' },
  { id: 5, url: 'https://norco.com.au/agrisolutions/images/dairy-pellets.jpg' },
  { id: 6, url: 'https://img.agriexpo.online/es/images_ag/photo-g/184777-18019754.jpg' },
  { id: 7, url: 'https://healthyharvestfeed.com/cdn/shop/files/Healthy-Harvest-Layer-Crumbles-40lb.png?v=1692369631&width=1000' },
  { id: 8, url: 'https://cdn-ilbcpnf.nitrocdn.com/wSTZtBDAFAkUiRjVAimsGXDeqyweOofJ/assets/images/optimized/rev-e97c853/kentfeeds.com/wp-content/uploads/KBS-HomeFresh-Shepherd16_50_B577_J3806_1500x1500.jpg' },
  { id: 9, url: 'https://mobileimages.lowes.com/productimages/ec8edbde-beb2-4082-b654-c6d4ad3f3792/66105366.png?size=pdhism' },
  { id: 10, url: 'https://www.jsvetpharma.com/data/watermark/20240408/6613a9aea53b8.jpg' },
  { id: 11, url: 'https://groplus.co.za/cdn/shop/files/ServusRTU_1.jpg?v=1752933463' },
  { id: 12, url: 'https://ik.imagekit.io/tuc2020/wp-content/uploads/2021/03/HW0422.jpg' },
  { id: 13, url: 'https://media.officedepot.com/images/f_auto%2Cq_auto%2Ce_sharpen%2Ch_450/products/919624/919624_o51_or_6994985/919624' },
  { id: 14, url: 'https://hidrofeed.com.br/assets/feno-C5O-frD3.png' },
]

await mkdir('public/images/products', { recursive: true })

for (const product of products) {
  try {
    console.log(`Downloading product ${product.id}...`)

    const response = await fetch(product.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 LishaAgrivitaImageOptimizer',
      },
      signal: AbortSignal.timeout(20000),
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const buffer = Buffer.from(await response.arrayBuffer())

    const output = `public/images/products/product-${product.id}.webp`

    await sharp(buffer)
      .rotate()
      .resize({
        width: 600,
        height: 450,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({
        quality: 78,
        effort: 5,
      })
      .toFile(output)

    console.log(`Saved: ${output}`)
  } catch (error) {
    console.error(`Product ${product.id} failed: ${error.message}`)
  }
}

console.log('Image optimisation process finished.')
