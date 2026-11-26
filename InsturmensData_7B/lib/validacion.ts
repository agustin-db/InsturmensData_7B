export type DatosInstrumento = {
  nombrePersona: string;
  nombreInstrumento: string;
  numeroParte: string;
  numeroSerie: string;
  fotoUrl?: string | null;
};

const campos = ['nombrePersona', 'nombreInstrumento', 'numeroParte', 'numeroSerie'] as const;

export function validarInstrumento(entrada: unknown): DatosInstrumento {
  if (!entrada || typeof entrada !== 'object') throw new Error('Datos inválidos.');
  const dato = entrada as Record<string, unknown>;
  const limpio = {} as Record<string, string>;

  for (const campo of campos) {
    const valor = dato[campo];
    if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > 120) {
      throw new Error('Completá todos los campos con un máximo de 120 caracteres.');
    }
    limpio[campo] = valor.trim();
  }

  const fotoUrl = typeof dato.fotoUrl === 'string' && dato.fotoUrl.trim() ? dato.fotoUrl.trim() : null;
  if (fotoUrl && !fotoUrl.startsWith('https://')) throw new Error('La URL de la foto no es válida.');

  return { ...limpio, fotoUrl } as DatosInstrumento;
}
