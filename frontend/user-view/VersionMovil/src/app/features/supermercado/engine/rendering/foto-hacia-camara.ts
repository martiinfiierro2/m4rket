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
