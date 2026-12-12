import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import OpenOrders from '../Portfilio/OpenOrders'
import TreadingHistory from '../Portfilio/TreadingHistory'

const Activity = () => {
  return (
    <div className='px-10 lg:px-20 py-6'>
      <Tabs defaultValue="history" className="w-full">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6">
          <p className='text-2xl font-semibold'>Trading Activity</p>
          <TabsList>
            <TabsTrigger value="history">Order History</TabsTrigger>
            <TabsTrigger value="open-orders">Open Orders</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="history">
          <TreadingHistory />
        </TabsContent>
        <TabsContent value="open-orders">
          <OpenOrders />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default Activity