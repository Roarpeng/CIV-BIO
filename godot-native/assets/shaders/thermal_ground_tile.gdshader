shader_type spatial;
render_mode cull_back;

// CIV-BIO 14×14 聚落热力学地块 Shader (GL Compatibility 兼容)
// tile_mode: 0=雪地/融土, 1=生石灰洁净地, 2=河岸泥坑, 3=腐败孢子, 4=发光湿苔

uniform float temp_norm : hint_range(0.0, 1.0) = 0.2;
uniform int tile_mode = 0;
uniform float pulse_strength : hint_range(0.0, 1.0) = 0.0;
uniform float seed_offset = 0.0;

varying vec3 v_world_pos;

float hash21(vec2 p) {
	p = fract(p * vec2(234.34, 435.345));
	p += dot(p, p + 34.23);
	return fract(p.x * p.y);
}

void vertex() {
	v_world_pos = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}

void fragment() {
	vec2 local_uv = UV;
	float edge_x = min(local_uv.x, 1.0 - local_uv.x);
	float edge_y = min(local_uv.y, 1.0 - local_uv.y);
	float edge = smoothstep(0.0, 0.10, min(edge_x, edge_y));
	float grain = hash21(floor(v_world_pos.xz * 6.0) + seed_offset) * 0.08;

	vec3 col = vec3(0.11, 0.17, 0.27);
	vec3 emis = vec3(0.0);
	float rough = 0.90;

	if (tile_mode == 1) {
		// 生石灰：惨白冷硬、极度整洁
		col = vec3(0.76, 0.80, 0.85) + grain * 0.4;
		rough = 0.86;
	} else if (tile_mode == 2) {
		// 泥坑：深赭湿土
		col = vec3(0.32, 0.20, 0.13) + grain * 0.6;
		rough = 0.62;
	} else if (tile_mode == 3) {
		// 腐败孢子：紫褐暗斑 + 呼吸脉动
		float pulse = sin(TIME * 3.2 + seed_offset) * 0.5 + 0.5;
		col = vec3(0.24, 0.11, 0.30);
		emis = vec3(0.68, 0.28, 0.92) * (0.20 + pulse * 0.28) * pulse_strength;
		rough = 0.72;
	} else if (tile_mode == 4) {
		// 发光湿苔：暗绿 -> 翡翠生物发光脉络
		float pulse = sin(TIME * 2.8 + seed_offset * 1.4) * 0.5 + 0.5;
		float vein = sin(v_world_pos.x * 16.0 + v_world_pos.z * 11.0) * 0.5 + 0.5;
		col = vec3(0.10, 0.28, 0.24) + vec3(0.06, 0.20, 0.14) * vein;
		emis = vec3(0.18, 0.88, 0.62) * (0.35 + pulse * 0.35) * pulse_strength;
		rough = 0.55;
	} else {
		// 热力学雪地 -> 窑火融雪焦糖砖光过渡
		vec3 icy_low = vec3(0.095, 0.155, 0.265);
		vec3 icy_mid = vec3(0.185, 0.275, 0.405);
		vec3 warm_soil = vec3(0.38, 0.26, 0.18);
		vec3 hearth_glow = vec3(0.58, 0.36, 0.20);
		if (temp_norm > 0.50) {
			float k = clamp((temp_norm - 0.50) / 0.50, 0.0, 1.0);
			col = mix(warm_soil, hearth_glow, k);
			emis = vec3(0.35, 0.16, 0.05) * k * 0.28;
			rough = 0.76;
		} else {
			col = mix(icy_low, icy_mid, temp_norm / 0.50);
		}
		col += grain * 0.5;
	}

	// 柔化石砖/地块边缝（比生硬黑框更有微缩沙盘质感）
	col *= mix(0.76, 1.04, edge);

	ALBEDO = col;
	ROUGHNESS = rough;
	METALLIC = 0.04;
	EMISSION = emis * (0.65 + edge * 0.35);
}
