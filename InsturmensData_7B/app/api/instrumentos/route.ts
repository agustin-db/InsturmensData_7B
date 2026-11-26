import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { validarInstrumento } from '@/lib/validacion';

export const runtime = 'nodejs';

function responderError(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return NextResponse.json({ error: 'El número de parte o de serie ya existe.' }, { status: 409 });
  }
  const mensaje = error instanceof Error ? error.message : 'No fue posible completar la operación.';
  return NextResponse.json({ error: mensaje }, { status: 400 });
}

export async function GET() {
  const instrumentos = await prisma.instrumento.findMany({ orderBy: { creadoEn: 'desc' } });
  return NextResponse.json(instrumentos);
}

export async function POST(request: Request) {
  try {
    const datos = validarInstrumento(await request.json());
    const instrumento = await prisma.instrumento.create({ data: datos });
    return NextResponse.json(instrumento, { status: 201 });
  } catch (error) {
    return responderError(error);
  }
}
