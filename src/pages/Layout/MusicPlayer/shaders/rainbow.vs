uniform mat4 MatrixP;
uniform mat4 MatrixV;
uniform mat4 MatrixW;
uniform vec4 TIMEPARAMS;
uniform vec3 FLOAT_PARAMS;

attribute vec4 POS2D_UV;                  // x, y, u + samplerIndex * 2, v

varying vec3 PS_TEXCOORD;
varying vec3 PS_POS;

void main()
{
    vec3 POSITION = vec3( POS2D_UV.x, POS2D_UV.y, 0 );
    float samplerIndex = floor( POS2D_UV.z / 2.0 );
    vec3 TEXCOORD0 = vec3( POS2D_UV.z - 2.0 * samplerIndex, POS2D_UV.w, samplerIndex );

	vec4 world_pos = MatrixW * vec4( POSITION, 1.0 );
	gl_Position = MatrixP * MatrixV * world_pos;

	PS_TEXCOORD = TEXCOORD0;
	PS_POS = world_pos.xyz;
}