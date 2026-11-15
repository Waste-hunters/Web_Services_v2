import { getStore, mutateStore } from '@/lib/mock/store';
import { simulateNetwork } from '@/lib/api/client';
import { emitPortalEvent } from '@/lib/events/bus';
import type { Sale } from '@/types/organization';

export async function listOrganizationSales(orgId: string): Promise<Sale[]> {
  await simulateNetwork(150, 300);
  const store = getStore();
  return (store.orgSales ?? []).filter((s) => s.orgId === orgId);
}

export async function completeSale(saleId: string): Promise<Sale> {
  await simulateNetwork(200, 400);

  let updatedSale: Sale | undefined;
  mutateStore((store) => {
    const sale = store.orgSales?.find((s) => s.id === saleId);
    if (!sale) throw new Error('Sale not found');
    sale.status = 'completed';
    sale.completedAt = new Date().toISOString();
    updatedSale = { ...sale };
  });

  if (!updatedSale) throw new Error('Sale not found');

  emitPortalEvent(
    'sale.completed',
    {
      saleId: updatedSale.id,
      buyerName: updatedSale.buyerName,
      buyerCompany: updatedSale.buyerCompany,
      quantityKg: updatedSale.quantityKg,
      totalRwf: updatedSale.totalRwf,
      completedAt: updatedSale.completedAt!,
    },
    'organization'
  );

  return updatedSale;
}

