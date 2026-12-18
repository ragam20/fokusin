uniform float aspect, mobile, time, flash, wave;
uniform vec2 breaks;
varying vec2 coord;

float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
             mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
}

// Rotated octaves give the dust lanes fine detail without a visible grid.
float clouds(vec2 p) {
  float sum = 0., weight = .5;
  for (int i=0; i<6; i++) {
    sum += weight * noise(p);
    p = mat2(1.7,1.3,-1.3,1.7)*p + 3.2;
    weight *= .52;
  }
  return sum;
}

float stars(vec2 p, float density) {
  vec2 cell = floor(p);
  float seed = hash(cell);
  vec2 d = fract(p) - .2 - .6*vec2(hash(cell+9.),hash(cell-3.));
  float size = dot(d,d);
  float glow = exp(-170.*size)+.12*exp(-26.*size);
  return glow*smoothstep(1.-density,1.,seed)*(.87+.13*sin(time*2.+seed*256.));
}

