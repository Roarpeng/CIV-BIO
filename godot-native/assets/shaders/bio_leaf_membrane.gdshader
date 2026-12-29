shader_type spatial;
render_mode blend_mix, depth_draw_never, cull_disabled;

// CIV-BIO 突变 D「发光叶膜穹顶」生物发光壳层 Shader (GL Compatibility 兼容)
// Fresnel 翡翠边缘光 + 世界坐标细胞叶脉呼吸脉动，保留透星半透明感。

uniform vec3 base_tint : source_color = vec3(0.12, 0.78, 0.58);
uniform vec3 rim_tint : source_color = vec3(0.58, 0.98, 0.86);
uniform float pulse_speed = 1.8;

varying vec3 v_world_pos;

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	float fresnel = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 2.3);
	float vein_a = sin(v_world_pos.x * 18.0 + v_world_pos.y * 12.0);
	float vein_b = cos(v_world_pos.z * 18.0 - v_world_pos.y * 10.0);
	float veins = smoothstep(0.58, 0.96, abs(vein_a * vein_b));
	float breath = sin(TIME * pulse_speed + v_world_pos.x * 1.5 + v_world_pos.z * 1.2) * 0.5 + 0.5;

	vec3 col = mix(base_tint, rim_tint, clamp(fresnel * 0.85 + veins * 0.45, 0.0, 1.0));
	ALBEDO = col;
	EMISSION = col * (0.65 + fresnel * 1.45 + veins * 0.85 + breath * 0.35);
	ROUGHNESS = 0.22;
	ALPHA = clamp(0.28 + fresnel * 0.52 + veins * 0.16, 0.22, 0.84);
}
