import ProductCard from '../ProductCard'
import productImage from '@assets/generated_images/Demo_store_sneakers_product_66e442f1.png'

export default function ProductCardExample() {
  return (
    <div className="p-8">
      <ProductCard
        id={1}
        name="Athletic Sneakers"
        price={89.99}
        image={productImage}
        category="Footwear"
        onAddToCart={(id) => console.log(`Product ${id} added to cart`)}
      />
    </div>
  )
}
