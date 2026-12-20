import ProductGrid from '../ProductGrid'

export default function ProductGridExample() {
  return (
    <div className="p-8">
      <ProductGrid onAddToCart={(id) => console.log(`Product ${id} added to cart`)} />
    </div>
  )
}
