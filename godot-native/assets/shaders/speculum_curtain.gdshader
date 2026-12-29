shader_type spatial;
render_mode unshaded, blend_mix, depth_draw_never, cull_disabled;

// CIV-BIO 第 5 代 Speculum Climax 通天古铜金 3D 镜像光幕 Shader (GL Compatibility 兼容)
// 竖直流动古铜金丝光幕 + 上升金尘脉冲 + 上下边缘锐利光晕。

uniform vec3 brass_core : source_color = vec3(0.88, 0.70, 0.38);
uniform vec3 gold_edge : source_color = vec3(1.0, 0.92, 0.62);
uniform float intensity = 1.45;

void fragment() {
	float v_flow = fract(UV.y * 6.0 - TIME * 0.22);
	float band = smoothstep(0.0, 0.12, v_flow) * (1.0 - smoothstep(0.12, 0.55, v_flow));
	float fine_strands = sin(UV.x * 90.0 + TIME * 0.6) * 0.5 + 0.5;
	float edge_x = 1.0 - smoothstep(0.0, 0.14, min(UV.x, 1.0 - UV.x));
	float edge_y = 1.0 - smoothstep(0.0, 0.16, UV.y);

	vec3 col = mix(brass_core, gold_edge, clamp(edge_x * 0.85 + band * 0.45 + edge_y * 0.4, 0.0, 1.0));
	float alpha = 0.11 + band * 0.16 + fine_strands * 0.06 + edge_x * 0.46 + edge_y * 0.28;

	ALBEDO = col * intensity;
	ALPHA = clamp(alpha, 0.06, 0.78);
}
