// Narrow emission filaments along the folds of the expanding shell.
float thread(float distanceToFold, float width) {
  return exp(-abs(distanceToFold)/width);
}

void main() {
  vec2 screen = vec2(aspect,1.);
  vec2 sky = coord*screen;
  vec2 center = mix(vec2(.145,.304),vec2(.202,.362),mobile);
  float radius = mix(min(.264,aspect*.165),aspect*.214,mobile);
  vec2 d = (coord-center)*screen/radius;
  vec2 p = mat2(.64,-.768,.768,.64)*d;
  p.y *= 1.52;
  vec2 drift = vec2(.009,-.006)*time;
  float fog = clouds(sky*3.6+drift);
  vec3 color = vec3(.009,.014,.035)+vec3(.33,.053,.107)*pow(fog,3.);
  float r = length(p);

  if (r < 1.62) {
    vec2 warp = vec2(clouds(p*2.+drift),clouds(p*3.-drift+8.))-.5;
    vec2 gas = p+.23*warp;
    float lace = clouds(gas*8.+drift);
    float fine = clouds(gas*17.-drift);
    float edge = length(gas)-.94+.08*(lace-.5);
    float side = smoothstep(-.75,.67,p.y-.36*p.x+.55*warp.x);
    float knots = smoothstep(.19,.8,lace*.62+fine*.38);
    float inside = 1.-smoothstep(-.14,.08,edge);
    float web = thread(lace-.51+.2*warp.y,.03)+.54*thread(fine-.51,.025);
    float strands = thread(gas.y+.38*sin(gas.x*3.)+.27*warp.y,.022)
                  + thread(gas.y-.25*cos(gas.x*4.)+.24*warp.x,.017);
    float ribs = thread(edge+.14+.33*warp.y,.031)+thread(edge+.04-.15*warp.x,.021);
    float red = (web*.65+knots*.27+.04+strands*.79)*inside + ribs*.78 + thread(edge+.1,.155)*.72;
    red *= (.21+side)*(.39+knots*1.1);
    float shock = edge-.082+.1*warp.y+.012*sin(6.*p.x+time*.36);
    float blue = thread(shock,.023)+.48*thread(shock-.032,.072)+.36*thread(edge,.16);
    blue *= (.25+knots)*(.5+.9*(1.-side));
    float ripple = thread(edge+1.-wave*1.55,.08)*sin(3.14159*wave);
    vec3 gasColor = mix(vec3(1.15,.115,.115),vec3(.66,.14,.66),breaks.y);
    vec3 shell = gasColor*red+vec3(.08,.57,1.22)*blue*(1.+breaks.x);
    shell *= 1.+ripple*.95+.8*flash*thread(r-1.+flash,.27);
    color += (shell + vec3(.12,.135,.16)*red*red)*(1.-smoothstep(1.28,1.6,r));
  }

  vec2 star = d-vec2(-.055,.08);
  float dist = length(star);
  float spikes = thread(min(abs(star.x),abs(star.y)),.004)*exp(-dist*10.);
  color += vec3(.65,.83,1.)*(exp(-27.*dist)+3.*exp(-110.*dist)+spikes)*(1.+flash*2.);
  color = 1.-exp(-color);
  float field = stars(sky*48.,.21)+stars(sky*106.,.29)*.52+stars(sky*17.,.056);
  color += vec3(.78,.87,1.)*field;
  color += vec3(1.,.75,.54)*stars(sky*31.+9.,.075);
  color *= 1.-.59*smoothstep(.55,.68,coord.x)*(1.-mobile);
  gl_FragColor = vec4(color,1.);
}
