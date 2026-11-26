import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { del } from '@vercel/blob';
import { prisma } from '@/lib/prisma';
import { validarInstrumento } from '@/lib/validacion';

export const runtime = 'nodejs';

function errorDeApi(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
    return NextResponse.json({ error: 'Instrumento no encontrado.' }, { status: 404 });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return NextResponse.json({ error: 'El número de parte o de serie ya existe.' }, { status: 409 });
  }
  return NextResponse.json({ error: error instanceof Error ? error.message : 'Operación no disponible.' }, { status: 400 });
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const instrumento = await prisma.instrumento.findUnique({ where: { id } });
  return instrumento
    ? NextResponse.json(instrumento)
    : NextResponse.json({ error: 'Instrumento no encontrado.' }, { status: 404 });
}

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const datos = validarInstrumento(await request.json());
    const anterior = await prisma.instrumento.findUnique({ where: { id } });
    if (!anterior) return NextResponse.json({ error: 'Instrumento no encontrado.' }, { status: 404 });
    const instrumento = await prisma.instrumento.update({ where: { id }, data: datos });
    if (anterior.fotoUrl && anterior.fotoUrl !== datos.fotoUrl) await del(anterior.fotoUrl);
    return NextResponse.json(instrumento);
  } catch (error) {
    return errorDeApi(error);
  }
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const instrumento = await prisma.instrumento.delete({ where: { id } });
    if (instrumento.fotoUrl) await del(instrumento.fotoUrl);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return errorDeApi(error);
  }
}
