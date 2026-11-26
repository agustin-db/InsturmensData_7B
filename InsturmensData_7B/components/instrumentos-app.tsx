'use client';

import Image from 'next/image';
import { upload } from '@vercel/blob/client';
import { ChangeEvent, FormEvent, useEffect, useState } from 'react';

type Instrumento = {
  id: string;
  nombrePersona: string;
  nombreInstrumento: string;
  numeroParte: string;
  numeroSerie: string;
  fotoUrl: string | null;
};

const vacio = { nombrePersona: '', nombreInstrumento: '', numeroParte: '', numeroSerie: '', fotoUrl: '' };

export function InstrumentosApp() {
  const [instrumentos, setInstrumentos] = useState<Instrumento[]>([]);
  const [formulario, setFormulario] = useState(vacio);
  const [editando, setEditando] = useState<Instrumento | null>(null);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [mensaje, setMensaje] = useState<{ texto: string; error?: boolean } | null>(null);

  async function cargar() {
    try {
      setCargando(true);
      const respuesta = await fetch('/api/instrumentos');
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error);
      setInstrumentos(datos);
    } catch (error) {
      setMensaje({ texto: error instanceof Error ? error.message : 'No fue posible conectar con la base.', error: true });
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { void cargar(); }, []);

  function cambiarCampo(event: ChangeEvent<HTMLInputElement>) {
    setFormulario((actual) => ({ ...actual, [event.target.name]: event.target.value }));
  }

  async function cargarFoto(event: ChangeEvent<HTMLInputElement>) {
    const archivo = event.target.files?.[0];
    if (!archivo) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(archivo.type) || archivo.size > 5 * 1024 * 1024) {
      setMensaje({ texto: 'Elegí una imagen JPG, PNG o WebP de hasta 5 MB.', error: true });
      return;
    }
    try {
      setSubiendo(true);
      const blob = await upload(`instrumentos/${crypto.randomUUID()}-${archivo.name}`, archivo, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });
      setFormulario((actual) => ({ ...actual, fotoUrl: blob.url }));
      setMensaje({ texto: 'Foto cargada correctamente.' });
    } catch (error) {
      setMensaje({ texto: error instanceof Error ? error.message : 'No se pudo cargar la foto.', error: true });
    } finally {
      setSubiendo(false);
    }
  }

  async function guardar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      const respuesta = await fetch(editando ? `/api/instrumentos/${editando.id}` : '/api/instrumentos', {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formulario),
      });
      const datos = await respuesta.json();
      if (!respuesta.ok) throw new Error(datos.error);
      setMensaje({ texto: editando ? 'Instrumento actualizado.' : 'Instrumento registrado.' });
      cancelarEdicion();
      await cargar();
    } catch (error) {
      setMensaje({ texto: error instanceof Error ? error.message : 'No se pudo guardar.', error: true });
    }
  }

  function iniciarEdicion(instrumento: Instrumento) {
    setEditando(instrumento);
    setFormulario({ ...instrumento, fotoUrl: instrumento.fotoUrl ?? '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelarEdicion() {
    setEditando(null);
    setFormulario(vacio);
  }

  async function eliminar(instrumento: Instrumento) {
    if (!window.confirm(`¿Eliminar el registro de ${instrumento.nombreInstrumento}?`)) return;
    const respuesta = await fetch(`/api/instrumentos/${instrumento.id}`, { method: 'DELETE' });
    if (!respuesta.ok) {
      const datos = await respuesta.json();
      setMensaje({ texto: datos.error || 'No se pudo eliminar.', error: true });
      return;
    }
    setMensaje({ texto: 'Instrumento eliminado.' });
    await cargar();
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="hero-icon" aria-hidden="true">✦</div>
        <div><p className="eyebrow">INVENTARIO TÉCNICO · 7B</p><h1>Instruments Data</h1><p>Registro y trazabilidad de instrumentos aeronáuticos.</p></div>
        <div className="counter"><strong>{instrumentos.length}</strong><span>instrumentos</span></div>
      </header>

      <section className="card form-card">
        <div className="section-heading"><div><p className="eyebrow">{editando ? 'EDICIÓN' : 'NUEVO REGISTRO'}</p><h2>{editando ? `Editar ${editando.nombreInstrumento}` : 'Registrar instrumento'}</h2></div><span className="online"><i /> Vercel Storage</span></div>
        <form onSubmit={guardar}>
          <div className="fields">
            <label>Persona que carga<input name="nombrePersona" value={formulario.nombrePersona} onChange={cambiarCampo} maxLength={100} required placeholder="Nombre y apellido" /></label>
            <label>Nombre del instrumento<input name="nombreInstrumento" value={formulario.nombreInstrumento} onChange={cambiarCampo} maxLength={120} required placeholder="Ej.: Tester ARINC 429" /></label>
            <label>Número de parte<input name="numeroParte" value={formulario.numeroParte} onChange={cambiarCampo} maxLength={80} required placeholder="P/N-0000" /></label>
            <label>Número de serie<input name="numeroSerie" value={formulario.numeroSerie} onChange={cambiarCampo} maxLength={80} required placeholder="S/N-0000" /></label>
          </div>
          <div className="photo-row"><label className="photo-upload">{subiendo ? 'Cargando foto…' : 'Seleccionar foto'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={cargarFoto} disabled={subiendo} /></label><span>JPG, PNG o WebP · máximo 5 MB</span>{formulario.fotoUrl && <Image src={formulario.fotoUrl} alt="Vista previa" width={52} height={52} className="preview" />}</div>
          <div className="form-actions"><button className="primary" type="submit" disabled={subiendo}>{editando ? 'Guardar cambios' : 'Registrar instrumento'}</button>{editando && <button className="secondary" type="button" onClick={cancelarEdicion}>Cancelar</button>}</div>
        </form>
      </section>

      {mensaje && <p className={`notice ${mensaje.error ? 'error' : ''}`} role="status">{mensaje.texto}</p>}

      <section className="card table-card"><div className="section-heading"><div><p className="eyebrow">REGISTROS</p><h2>Inventario cargado</h2></div><span className="muted">{cargando ? 'Actualizando…' : 'Datos sincronizados'}</span></div>
        <div className="table-wrap"><table><thead><tr><th>Foto</th><th>Instrumento</th><th>Responsable</th><th>N.º parte / serie</th><th /></tr></thead><tbody>
          {!cargando && instrumentos.length === 0 && <tr><td className="empty" colSpan={5}>No hay instrumentos cargados todavía.</td></tr>}
          {instrumentos.map((instrumento) => <tr key={instrumento.id}><td>{instrumento.fotoUrl ? <Image src={instrumento.fotoUrl} alt={instrumento.nombreInstrumento} width={44} height={44} className="thumbnail" /> : <span className="placeholder">⌁</span>}</td><td><strong>{instrumento.nombreInstrumento}</strong></td><td>{instrumento.nombrePersona}</td><td><code>{instrumento.numeroParte}</code><br /><code>{instrumento.numeroSerie}</code></td><td className="actions"><button onClick={() => iniciarEdicion(instrumento)}>Editar</button><button className="danger" onClick={() => void eliminar(instrumento)}>Eliminar</button></td></tr>)}
        </tbody></table></div>
      </section>
    </main>
  );
}
