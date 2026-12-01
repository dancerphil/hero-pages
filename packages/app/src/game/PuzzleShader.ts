export const PUZZLE_VERTEX = `#version 300 es
precision highp float;
in vec2 a_position;
uniform vec2 u_resolution;
uniform vec2 u_pos;
uniform vec2 u_size;
out vec2 v_uv;

void main() {
    vec2 pixel = u_pos + a_position * u_size;
    vec2 clip = pixel / u_resolution * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
    v_uv = a_position;
}
`;

const FRAGMENT_HEAD = `#version 300 es
precision highp float;
uniform sampler2D u_texture;
uniform vec4 u_slice;
uniform vec4 u_flags;
uniform vec4 u_cuts;
in vec2 v_uv;
out vec4 fragColor;

const float EDGE_VALUE = 0.2;

float convexDepth(float depth, vec2 q, float bias, float flagA, float flagB) {
    if (flagA * flagB < 0.5) return depth;
    float r = EDGE_VALUE;
    float inset = bias + r;
    if (max(q.x, q.y) < inset) return min(depth, r - length(q - vec2(inset)));
    return depth;
}

float concaveDepth(float depth, vec2 q, float bias, float cutA, float cutB) {
    if (cutA * cutB < 0.5) return depth;
    if (max(q.x, q.y) < bias) return min(depth, length(q) - bias);
    return depth;
}

float pieceDepth(vec2 p, float bias) {
    float depth = 10.0;
    if (u_flags.x > 0.5) depth = min(depth, 1.0 - p.x - bias);
    if (u_flags.y > 0.5) depth = min(depth, p.x - bias);
    if (u_flags.z > 0.5) depth = min(depth, 1.0 - p.y - bias);
    if (u_flags.w > 0.5) depth = min(depth, p.y - bias);
    depth = convexDepth(depth, p, bias, u_flags.y, u_flags.w);
    depth = convexDepth(depth, vec2(1.0 - p.x, p.y), bias, u_flags.x, u_flags.w);
    depth = convexDepth(depth, 1.0 - p, bias, u_flags.x, u_flags.z);
    depth = convexDepth(depth, vec2(p.x, 1.0 - p.y), bias, u_flags.y, u_flags.z);
    depth = concaveDepth(depth, p, bias, u_cuts.y, u_cuts.w);
    depth = concaveDepth(depth, vec2(1.0 - p.x, p.y), bias, u_cuts.x, u_cuts.w);
    depth = concaveDepth(depth, 1.0 - p, bias, u_cuts.x, u_cuts.z);
    depth = concaveDepth(depth, vec2(p.x, 1.0 - p.y), bias, u_cuts.y, u_cuts.z);
    return depth;
}
`;

export const PUZZLE_FRAGMENT = FRAGMENT_HEAD + `
void main() {
    float bias = 0.1 * EDGE_VALUE;
    float depth = pieceDepth(v_uv, bias);
    float w = fwidth(depth) + 1e-5;
    vec4 o = texture(u_texture, (u_slice.zw + v_uv) / u_slice.xy);
    float a = smoothstep(-w, w, depth);
    fragColor = vec4(o.rgb * a, a);
}
`;
