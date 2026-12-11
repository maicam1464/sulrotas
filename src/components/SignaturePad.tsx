import { useEffect, useRef, type PointerEvent } from 'react';

interface SignaturePadProps {
  onChange: (assinatura: string | null) => void;
}

export default function SignaturePad({ onChange }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const desenhandoRef = useRef(false);
  const temTracoRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const contexto = canvas?.getContext('2d');
    if (!canvas || !contexto) return;
    contexto.lineWidth = 3;
    contexto.lineCap = 'round';
    contexto.lineJoin = 'round';
    contexto.strokeStyle = '#0f172a';
  }, []);

  const posicaoNoCanvas = (evento: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const retangulo = canvas.getBoundingClientRect();
    return {
      x: ((evento.clientX - retangulo.left) / retangulo.width) * canvas.width,
      y: ((evento.clientY - retangulo.top) / retangulo.height) * canvas.height,
    };
  };

  const iniciar = (evento: PointerEvent<HTMLCanvasElement>) => {
    const contexto = canvasRef.current?.getContext('2d');
    if (!contexto) return;
    evento.currentTarget.setPointerCapture(evento.pointerId);
    desenhandoRef.current = true;
    const { x, y } = posicaoNoCanvas(evento);
    contexto.beginPath();
    contexto.moveTo(x, y);
  };

  const desenhar = (evento: PointerEvent<HTMLCanvasElement>) => {
    if (!desenhandoRef.current) return;
    const contexto = canvasRef.current?.getContext('2d');
    if (!contexto) return;
    const { x, y } = posicaoNoCanvas(evento);
    contexto.lineTo(x, y);
    contexto.stroke();
    temTracoRef.current = true;
  };

  const finalizar = () => {
    if (!desenhandoRef.current) return;
    desenhandoRef.current = false;
    const canvas = canvasRef.current;
    if (canvas && temTracoRef.current) onChange(canvas.toDataURL('image/png'));
  };

  const limpar = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    temTracoRef.current = false;
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-white">
        <canvas
          ref={canvasRef}
          width={600}
          height={200}
          onPointerDown={iniciar}
          onPointerMove={desenhar}
          onPointerUp={finalizar}
          onPointerLeave={finalizar}
          className="block h-40 w-full cursor-crosshair touch-none"
        />
        <span className="pointer-events-none absolute bottom-2 left-3 text-xs text-slate-400">Assine aqui</span>
      </div>
      <button type="button" onClick={limpar} className="text-xs font-medium text-slate-600 hover:text-slate-900">
        Limpar assinatura
      </button>
    </div>
  );
}
