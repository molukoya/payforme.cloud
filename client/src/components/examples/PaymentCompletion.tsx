import PaymentCompletion from '../PaymentCompletion'

export default function PaymentCompletionExample() {
  const mockItems = [
    { name: "Athletic Sneakers", quantity: 1, price: 89.99 },
    { name: "Wireless Headphones", quantity: 2, price: 149.99 },
  ]

  return (
    <div className="bg-background p-8">
      <PaymentCompletion
        buyerName="Sarah Johnson"
        items={mockItems}
        total={389.97}
        onComplete={(data) => console.log('Payment completed:', data)}
      />
    </div>
  )
}
