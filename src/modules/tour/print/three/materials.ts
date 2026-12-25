// How things look: printed plastic (fine layer lines, soft block seams), the
// see-through ghost, and the flat bright face where a model is cut open.
import {
  AdditiveBlending, AlwaysStencilFunc, BackSide, Color, DecrementWrapStencilOp, FrontSide, IncrementWrapStencilOp, MeshBasicMaterial,
  MeshStandardMaterial, NotEqualStencilFunc, NormalBlending, type Plane, ReplaceStencilOp, ShaderMaterial, type Side,
} from "three";

const VERTEX_HEAD = `
attribute vec2 aCell;
attribute vec4 aTint;
varying vec3 vObj;
varying vec3 vObjN;
varying vec2 vCell;
varying vec4 vTint;
`;
const VERTEX_BODY = `
vObj = position;
vObjN = normal;
vCell = aCell;
vTint = aTint;
`;
const FRAGMENT_HEAD = `
uniform float uLayer;
uniform mat3 normalMatrix;
varying vec3 vObj;
varying vec3 vObjN;
varying vec2 vCell;
varying vec4 vTint;
`;
// Lines and seams fade out before they get finer than a pixel, or they would shimmer.
const FRAGMENT_NORMAL = `
vec3 plN = normalize(vObjN);
float plShade = 0.0;
if (uLayer > 0.0) {
  float p = vObj.z / uLayer;
  float w = fwidth(p);
  float show = (1.0 - smoothstep(0.22, 0.55, w)) * (1.0 - smoothstep(0.8, 0.98, abs(plN.z)));
  float s = fract(p) - 0.5;
  plN.z += s * 0.62 * show;
  plShade += smoothstep(0.26 - w, 0.5, abs(s)) * 0.2 * show;
}
vec2 cs = fract(vCell) - 0.5;
vec2 cw = fwidth(vCell);
float cfade = 1.0 - smoothstep(0.08, 0.3, max(cw.x, cw.y));
vec2 rim = smoothstep(vec2(0.40), vec2(0.5), abs(cs)) * sign(cs) * cfade;
vec3 an = abs(vObjN);
vec3 push = an.x > 0.7 ? vec3(0.0, rim) : (an.y > 0.7 ? vec3(rim.x, 0.0, rim.y) : vec3(rim, 0.0));
plN += push * 0.85;
vec2 line = smoothstep(vec2(0.478) - cw, vec2(0.49), abs(cs)) * cfade;
plShade += max(line.x, line.y) * 0.34;
normal = normalize(normalMatrix * plN);
`;

export interface Plastic extends MeshStandardMaterial {
  userData: { layer: { value: number } };
}

export function plastic(color: string, layer: number, plane?: Plane): Plastic {
  const material = new MeshStandardMaterial({ color, roughness: 0.42, metalness: 0, clippingPlanes: plane ? [plane] : null, clipShadows: true }) as Plastic;
  material.userData.layer = { value: layer };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLayer = material.userData.layer;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>${VERTEX_HEAD}`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>${VERTEX_BODY}`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>${FRAGMENT_HEAD}`)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, vTint.rgb, vTint.a);")
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>${FRAGMENT_NORMAL}\ndiffuseColor.rgb *= 1.0 - plShade;`);
  };
  material.customProgramCacheKey = () => "pl-plastic";
  return material;
}

/** Counts how often a line of sight goes into and out of the cut model: not zero = inside the plastic. */
export function stencilCount(side: Side, plane: Plane): MeshBasicMaterial {
  const op = side === BackSide ? IncrementWrapStencilOp : DecrementWrapStencilOp;
  return new MeshBasicMaterial({
    side, depthWrite: false, depthTest: false, colorWrite: false, clippingPlanes: [plane],
    stencilWrite: true, stencilFunc: AlwaysStencilFunc, stencilFail: op, stencilZFail: op, stencilZPass: op,
  });
}

/** The cut face itself, drawn only where the count is not zero. */
export function cutFace(color: Color): MeshBasicMaterial {
  return new MeshBasicMaterial({
    color, toneMapped: false, stencilWrite: true, stencilRef: 0, stencilFunc: NotEqualStencilFunc,
    stencilFail: ReplaceStencilOp, stencilZFail: ReplaceStencilOp, stencilZPass: ReplaceStencilOp,
  });
}

export const cutColour = (color: string): Color => new Color(color).lerp(new Color("#ffffff"), 0.42);

/** Only the nearest surface of a ghost is drawn: this one lays down its depth first. */
export function ghostDepth(): MeshBasicMaterial {
  return new MeshBasicMaterial({ colorWrite: false, transparent: true, side: FrontSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
}

/** Glassy: faint in the middle, clear at the rim. */
export function ghostGlass(color: string): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, blending: NormalBlending,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2,
    uniforms: { uColor: { value: new Color(color).lerp(new Color("#ffffff"), 0.35) } },
    vertexShader: `
      attribute vec2 aCell;
      varying vec3 vN; varying vec3 vV; varying vec2 vCell;
      void main() {
        vCell = aCell;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalMatrix * normal; vV = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uColor; varying vec3 vN; varying vec3 vV; varying vec2 vCell;
      void main() {
        float facing = abs(dot(normalize(vN), normalize(vV)));
        float rim = pow(1.0 - facing, 2.2);
        vec2 cs = abs(fract(vCell) - 0.5);
        vec2 seam = smoothstep(vec2(0.475) - fwidth(vCell), vec2(0.495), cs);
        gl_FragColor = vec4(uColor, min(0.95, 0.16 + 0.72 * rim + 0.4 * max(seam.x, seam.y)));
        #include <colorspace_fragment>
      }`,
  });
}

/** Light that adds up (glow round a hot tip). */
export const glowBlend = AdditiveBlending;
