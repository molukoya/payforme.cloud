import { useState } from 'react'
import CartSummary from '../CartSummary'
import sneakersImg from '@assets/generated_images/Demo_store_sneakers_product_66e442f1.png'
import headphonesImg from '@assets/generated_images/Demo_store_headphones_product_a6aa34ca.png'

export default function CartSummaryExample() {
  const [items, setItems] = useState([
    { id: 1, name: "Athletic Sneakers", price: 89.99, quantity: 1, image: sneakersImg },
    { id: 2, name: "Wireless Headphones", price: 149.99, quantity: 2, image: headphonesImg },
  ])

  return (
    <div className="p-8 max-w-2xl">
      <CartSummary
        items={items}
        onUpdateQuantity={(id, quantity) => {
          setItems(items.map(item => item.id === id ? { ...item, quantity } : item))
        }}
        onRemoveItem={(id) => {
          setItems(items.filter(item => item.id !== id))
        }}
        onCheckout={() => console.log('Checkout clicked')}
      />
    </div>
  )
}
