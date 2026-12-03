import { categories, products } from '../data/products'

export async function getProducts() {
  return products
}

export async function getCategories() {
  return categories
}