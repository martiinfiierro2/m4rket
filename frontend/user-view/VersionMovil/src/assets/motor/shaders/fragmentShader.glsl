precision highp float;

varying vec3 Normal;
varying vec3 ViewPosition;
varying vec2 TextureCoord;
uniform mat4 uViewMatrix;
uniform sampler2D uSampler;
uniform bool uEsFotografia;
uniform bool uEsPila;
uniform bool uComprado;
uniform bool uEsSuelo;

vec3 aLineal(vec3 color) {
    return mix(color / 12.92, pow((color + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), color));
}

vec3 aSRGB(vec3 color) {
    color = max(color, vec3(0.0));
    return mix(12.92 * color, 1.055 * pow(color, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), color));
}

// Adaptación del ACES fitted de Three.js 0.163.0 usado en el render aprobado.
// Copyright 2010-2024 three.js authors, MIT; véase docs/licencias/three-aces.txt.
vec3 tonoACES(vec3 color) {
    const mat3 entrada = mat3(
        vec3(0.59719, 0.07600, 0.02840),
        vec3(0.35458, 0.90834, 0.13383),
        vec3(0.04823, 0.01566, 0.83777)
    );
    const mat3 salida = mat3(
        vec3(1.60475, -0.10208, -0.00327),
        vec3(-0.53108, 1.10813, -0.07276),
        vec3(-0.07367, -0.00605, 1.07602)
    );
    color = entrada * (color * (1.02 / 0.6));
    vec3 a = color * (color + 0.0245786) - 0.000090537;
    vec3 b = color * (0.983729 * color + 0.4329510) + 0.238081;
    return clamp(salida * (a / b), 0.0, 1.0);
}

float distanciaSegmento(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float t = clamp(dot(p - a, ab) / dot(ab, ab), 0.0, 1.0);
    return length(p - (a + t * ab));
}

uniform bool uEsRotulo;

void main() {
    vec4 texel = texture2D(uSampler, TextureCoord);
    if (uEsRotulo) { if (texel.a < 0.5) discard; gl_FragColor = texel; return; }
    // Las fotos conservan su color sin iluminación; solo los comprados llevan una máscara verde.
    if (uEsFotografia) {
        // El filo distingue las capas de una pila sin alterar las fotos individuales.
        if (uEsPila) {
            vec2 uvPila = clamp(TextureCoord, vec2(0.0), vec2(1.0));
            float bordePila = min(min(uvPila.x, 1.0 - uvPila.x), min(uvPila.y, 1.0 - uvPila.y));
            vec3 papel = mix(vec3(1.0), texel.rgb, texel.a);
            texel = vec4(mix(vec3(0.56, 0.64, 0.57), papel, smoothstep(0.012, 0.035, bordePila)), 1.0);
        }
        if (!uComprado) {
            gl_FragColor = texel;
            return;
        }
        // El filtro cubre también el fondo blanco o transparente del recuadro.
        vec3 base = mix(vec3(1.0), texel.rgb, texel.a);
        vec3 foto = mix(base, vec3(0.258824, 0.611765, 0.384314), 0.55);
        vec3 pino = vec3(0.129412, 0.294118, 0.258824);
        vec2 uv = clamp(TextureCoord, vec2(0.0), vec2(1.0));
        float distanciaBorde = min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y));
        float borde = 1.0 - smoothstep(0.045, 0.065, distanciaBorde);
        foto = mix(foto, pino, borde);

        // Insignia y verificación dibujadas sobre la foto, sin otra textura ni geometría.
        float insignia = 1.0 - smoothstep(0.17, 0.19, length(uv - vec2(0.77, 0.23)));
        foto = mix(foto, pino, insignia);
        float trazo = min(
            distanciaSegmento(uv, vec2(0.68, 0.23), vec2(0.75, 0.30)),
            distanciaSegmento(uv, vec2(0.75, 0.30), vec2(0.86, 0.15))
        );
        float marca = 1.0 - smoothstep(0.02, 0.035, trazo);
        foto = mix(foto, vec3(1.0), marca);
        gl_FragColor = vec4(foto, 1.0);
        return;
    }

    vec3 n = normalize(Normal);
    vec3 principal = normalize(vec3(-18.0, 40.0, -14.0));
    vec3 relleno = normalize(vec3(20.0, 18.0, 24.0));
    vec3 cielo = aLineal(vec3(1.0, 0.980392, 0.941176));
    vec3 suelo = aLineal(vec3(0.537255, 0.588235, 0.513725));
    vec3 luzCalida = aLineal(vec3(1.0, 0.956863, 0.874510));
    vec3 luzRelleno = aLineal(vec3(0.858824, 0.913725, 0.929412));
    float difusa = max(dot(n, principal), 0.0);
    vec3 ambiente = mix(suelo, cielo, n.y * 0.5 + 0.5) * 1.35;
    vec3 irradiancia = ambiente + luzCalida * (2.4 * difusa)
        + luzRelleno * (0.45 * max(dot(n, relleno), 0.0));
    vec3 base = aLineal(texel.rgb) * (uEsSuelo ? 1.0 : 0.965);
    vec3 color = base * irradiancia / 3.14159265;

    vec3 normalVista = normalize(mat3(uViewMatrix) * n);
    vec3 luzVista = normalize(mat3(uViewMatrix) * principal);
    vec3 haciaCamara = normalize(-ViewPosition);
    vec3 mitad = normalize(luzVista + haciaCamara);
    float brillo = pow(max(dot(normalVista, mitad), 0.0), 40.0) * difusa;
    color += luzCalida * brillo * (uEsSuelo ? 0.002 : 0.02);
    gl_FragColor = vec4(aSRGB(tonoACES(color)), texel.a);
}
