import { STATUS_PEDIDO } from '@/constants';
import type { StatusPedido } from '@/types';

export default function StatusBadge({ status }: { status: StatusPedido }) {
  const config = STATUS_PEDIDO[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${config.badge}`}>
      {config.label}
    </span>
  );
}
