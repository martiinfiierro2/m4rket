import { TRecursoTextura } from './TRecursoTextura';

describe('TRecursoTextura: carga y reutilización', () => {
  let fetchSpy: jasmine.Spy;
  let localToken: string | null;
  let sessionToken: string | null;
  const blob = new Blob(['imagen de prueba'], { type: 'image/png' });

  beforeEach(() => {
    localToken = localStorage.getItem('tokenUsuario');
    sessionToken = sessionStorage.getItem('tokenUsuario');
    localStorage.removeItem('tokenUsuario');
    sessionStorage.removeItem('tokenUsuario');
    fetchSpy = spyOn(window, 'fetch');
  });

  afterEach(() => {
    for (const [storage, token] of [[localStorage, localToken], [sessionStorage, sessionToken]] as const) {
      if (token === null) storage.removeItem('tokenUsuario');
      else storage.setItem('tokenUsuario', token);
    }
  });

  it('comparte una descarga entre consumidores simultáneos y posteriores', async () => {
    let finish!: (response: Response) => void;
    const respuesta = new Promise<Response>(resolve => { finish = resolve; });
    fetchSpy.and.callFake(() => respuesta.then(response => response.clone()));
    const resource = new TRecursoTextura('producto.png');
    const first = resource.cargarFicheroAPI('producto.png');
    const second = resource.cargarFicheroAPI('producto.png');
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    finish(new Response(blob));
    const [a, b] = await Promise.all([first, second]);
    expect(a).toBe(b);
    expect(await resource.cargarFicheroAPI('producto.png')).toBe(a);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(await resource.getImagenTextura()).toBe(a);
  });

  it('lee la sesión vigente al descargar, en vez de conservar un token antiguo', async () => {
    localStorage.setItem('tokenUsuario', 'token-anterior');
    const resource = new TRecursoTextura('producto.png');
    sessionStorage.setItem('tokenUsuario', 'token-de-sesion');
    fetchSpy.and.resolveTo(new Response(blob));
    await resource.cargarFicheroAPI('producto.png');
    const options = fetchSpy.calls.mostRecent().args[1] as RequestInit;
    expect(new Headers(options.headers).get('x-token')).toBe('token-de-sesion');
  });

  it('permite reintentar una descarga que ha fallado', async () => {
    fetchSpy.and.returnValues(
      Promise.resolve(new Response('', { status: 503 })),
      Promise.resolve(new Response(blob))
    );
    const resource = new TRecursoTextura('producto.png');
    await expectAsync(resource.cargarFicheroAPI('producto.png')).toBeRejected();
    expect((await resource.cargarFicheroAPI('producto.png')).size).toBe(blob.size);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('mantiene separadas la imagen local y la imagen de la API', async () => {
    fetchSpy.and.callFake(() => Promise.resolve(new Response(blob)));
    const resource = new TRecursoTextura('compartida.png');
    await resource.cargarFichero('compartida.png');
    await resource.cargarFicheroAPI('compartida.png');
    await resource.cargarFichero('compartida.png');
    await resource.cargarFicheroAPI('compartida.png');
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('descarta los bytes dañados para que el siguiente intento vuelva a descargarlos', async () => {
    fetchSpy.and.callFake(() => Promise.resolve(new Response(blob)));
    const resource = new TRecursoTextura('producto.png');
    const original = await resource.cargarFicheroAPI('producto.png');
    resource.invalidarFichero('producto.png', true);
    expect(await resource.cargarFicheroAPI('producto.png')).not.toBe(original);
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('codifica el nombre sin convertir sus caracteres en parte de la URL', async () => {
    fetchSpy.and.resolveTo(new Response(blob));
    const resource = new TRecursoTextura('foto con espacio#.png');
    await resource.cargarFicheroAPI('foto con espacio#.png');
    expect(fetchSpy.calls.mostRecent().args[0]).toBe('/api/uploads/fotoproducto/foto%20con%20espacio%23.png');
  });
});
