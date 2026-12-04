import AddressList from '@/components/address/address-list'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/partner/address')({
  component: RouteComponent,
})

function RouteComponent() {
  return <AddressList/>
}
