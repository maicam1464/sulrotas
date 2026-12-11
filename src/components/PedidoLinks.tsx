import { MapPin, Eye } from 'lucide-react';
import { urlGoogleMaps, urlStreetView } from '@/lib/links';
import type { Coordenada } from '@/types';

const ESTILO_LINK =
  'inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700';

export default function PedidoLinks({ posicao }: { posicao: Coordenada }) {
  return (
    <div className="flex flex-wrap gap-2">
      <a href={urlGoogleMaps(posicao)} target="_blank" rel="noopener noreferrer" className={ESTILO_LINK}>
        <MapPin className="h-3.5 w-3.5" />
        Google Maps
      </a>
      <a href={urlStreetView(posicao)} target="_blank" rel="noopener noreferrer" className={ESTILO_LINK}>
        <Eye className="h-3.5 w-3.5" />
        Street View
      </a>
    </div>
  );
}
