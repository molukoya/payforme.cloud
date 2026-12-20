import PaymentRequestForm from '../PaymentRequestForm'

export default function PaymentRequestFormExample() {
  return (
    <div className="p-8 bg-background">
      <PaymentRequestForm
        total={329.97}
        onSubmit={(data) => console.log('Payment request:', data)}
      />
    </div>
  )
}
