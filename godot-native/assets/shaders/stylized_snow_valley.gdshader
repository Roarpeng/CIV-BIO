shader_type spatial;
render_mode cull_back;

// CIV-BIO 风格化寒冬河谷地形 Shader (GL Compatibility 兼容)
// 平缓雪原呈现微冷蓝星光积雪，陡坡露出深板岩山石肌理，远距自动融入寒夜深蓝雾。

varying vec3 v_world_pos;
varying float v_slope;

float hash21(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
	v_slope = clamp(NORMAL.y, 0.0, 1.0);
}

void fragment() {
	vec2 uv_snow = v_world_pos.xz * 0.42;
	float drift = sin(uv_snow.x * 1.3 + sin(uv_snow.y * 0.9) * 1.2) * 0.5 + 0.5;
	float sparkle_cell = hash21(floor(v_world_pos.xz * 7.0));
	float sparkle = smoothstep(0.965, 0.998, sparkle_cell) * 0.22;

	vec3 snow_dark = vec3(0.085, 0.145, 0.255);
	vec3 snow_lit = vec3(0.185, 0.285, 0.440);
	vec3 rock_col = vec3(0.065, 0.085, 0.130);

	float rock_mask = smoothstep(0.76, 0.94, v_slope);
	vec3 snow_col = mix(snow_dark, snow_lit, drift * 0.65 + smoothstep(0.0, 3.8, v_world_pos.y) * 0.35);
	vec3 final_col = mix(rock_col, snow_col, rock_mask);

	// 聚落周边柔暖散射晕（减弱冰冷塑料感）
	float dist_center = length(v_world_pos.xz);
	float hearth_tint = (1.0 - smoothstep(4.0, 14.0, dist_center)) * 0.09;
	final_col += vec3(0.18, 0.10, 0.05) * hearth_tint;

	ALBEDO = final_col;
	ROUGHNESS = mix(0.95, 0.78, rock_mask);
	METALLIC = 0.04;
	EMISSION = vec3(0.55, 0.78, 0.98) * sparkle * rock_mask;
}
