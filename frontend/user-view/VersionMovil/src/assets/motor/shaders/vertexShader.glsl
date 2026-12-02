attribute vec3 aVertexPosition;
attribute vec3 aNormalCoord;
attribute vec2 aTextureCoord;

// uModelMatrix contiene vista × modelo, como en el pase de selección existente.
uniform mat4 uModelMatrix;
uniform mat4 uNormalMatrix;
uniform mat4 uProjectionMatrix;

varying vec3 Normal;
varying vec3 ViewPosition;
varying vec2 TextureCoord;

void main() {
    vec4 viewPosition = uModelMatrix * vec4(aVertexPosition, 1.0);
    gl_Position = uProjectionMatrix * viewPosition;
    Normal = mat3(uNormalMatrix) * aNormalCoord;
    ViewPosition = viewPosition.xyz;
    TextureCoord = aTextureCoord;
}
