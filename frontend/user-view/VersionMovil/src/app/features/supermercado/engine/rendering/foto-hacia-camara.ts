import { mat4, vec3 } from 'gl-matrix';

// Conserva el centro y las dimensiones del OBJ; solo cambia su orientación.
export function orientarFotoHaciaCamara(mundo: mat4, vista: mat4): mat4 {
  const camara = mat4.invert(mat4.create(), vista);
  if (!camara) return mat4.clone(mundo);
  // pin.obj ocupa X [-.5,.5], Y 0, Z [-1,0]. Su centro local es (0,0,-.5).
  const centro = vec3.transformMat4(vec3.create(), vec3.fromValues(0, 0, -.5), mundo);
  const ancho = Math.hypot(mundo[0], mundo[1], mundo[2]);
  const alto = Math.hypot(mundo[8], mundo[9], mundo[10]);
  const profundidad = Math.hypot(mundo[4], mundo[5], mundo[6]);
  const resultado = mat4.create();
  for (let i = 0; i < 3; i++) {
    resultado[i] = camara[i] * ancho;
    resultado[4 + i] = -camara[8 + i] * profundidad;
    resultado[8 + i] = camara[4 + i] * alto;
    resultado[12 + i] = centro[i] + camara[4 + i] * alto / 2;
  }
  return resultado;
}

// Los desplazamientos de la pila se aplican al plano de camara, conservando el anclaje mundial.
export function distribuirFoto(mundo: mat4, vista: mat4, proyeccion: mat4, ancho: number, alto: number,
  resolver: (ancla: import('../scene/grupos-pines').AnclaFoto) => import('../scene/grupos-pines').AjusteFoto): mat4 {
  const orientada = orientarFotoHaciaCamara(mundo, vista);
  const centro = vec3.transformMat4(vec3.create(), vec3.fromValues(0,0,-.5), orientada);
  const enVista = vec3.transformMat4(vec3.create(), centro, vista);
  const clipW = enVista[2] * proyeccion[11] + proyeccion[15];
  if (!(clipW > 0) || ancho <= 0 || alto <= 0) return orientada;
  const porPixelX = 2 * clipW / (proyeccion[0] * ancho), porPixelY = 2 * clipW / (proyeccion[5] * alto);
  const pantalla = vec3.transformMat4(vec3.create(), enVista, proyeccion);
  const anchoMundo = Math.hypot(orientada[0],orientada[1],orientada[2]), altoMundo = Math.hypot(orientada[8],orientada[9],orientada[10]);
  const ajuste = resolver({x:(pantalla[0]+1)*ancho/2,y:(1-pantalla[1])*alto/2,ancho:anchoMundo/porPixelX,alto:altoMundo/porPixelY});
  const camara = mat4.invert(mat4.create(),vista); if (!camara) return orientada;
  const escala = ajuste.tamano === undefined ? 1 : ajuste.tamano * porPixelX / anchoMundo;
  const desplazamiento = vec3.fromValues(0,0,0);
  for(let i=0;i<3;i++)desplazamiento[i]=camara[i]*ajuste.x*porPixelX-camara[4+i]*ajuste.y*porPixelY+camara[8+i]*(ajuste.profundidad||0);
  if (ajuste.giro) {
    const coseno = Math.cos(ajuste.giro), seno = Math.sin(ajuste.giro);
    for (let i = 0; i < 3; i++) {
      const derecha = orientada[i], arriba = orientada[8 + i];
      orientada[i] = derecha * coseno + arriba * anchoMundo / altoMundo * seno;
      orientada[8 + i] = arriba * coseno - derecha * altoMundo / anchoMundo * seno;
    }
  }
  // Escalar alrededor del centro de la foto, nunca alrededor del origen del mueble.
  for(let i=0;i<3;i++){
    orientada[i]*=escala;orientada[4+i]*=escala;orientada[8+i]*=escala;
    orientada[12+i]=centro[i]+desplazamiento[i]+orientada[8+i]/2;
  }
  return orientada;
}
