// Two expanding fans of gas, with threads stretched along the outflow.
vec3 wings(vec2 p) {
  float x = abs(p.x);
  float t = time*.022;
  vec2 flow = vec2(p.x-sign(p.x)*t,p.y);
  vec2 warp = vec2(clouds(p*3.+t*.22),clouds(p*4.+8.-t*.21))-.5;
  float width = .10+.51*x;
  float angle = (p.y+.195*warp.y+.09*p.x*p.x)/width;
  float a = abs(angle);
  float folds = clouds(vec2(flow.x*3.,angle*6.)+warp*.63);
  float lace = clouds(flow*13.+warp*2.);
  float gas = clouds(vec2(flow.x*8.,angle*19.)+2.*warp);
  float tip = 1.-smoothstep(.51,1.10,x+.19*angle*angle+.26*warp.x-.25*folds);
  float shell = exp(-6.*abs(a-.76+.55*(folds-.5)));
  float fan = exp(-1.5*a*a);
  float threads = pow(max(0.,.54*folds+.46*gas),3.)*6.;
  float rim = exp(-32.*abs(lace+.23*warp.x-.55));
  float light = tip*(fan*(.35+threads)+shell*(.26+lace+rim*.98));
  light *= .12+1.75*lace;

  vec3 rose = mix(vec3(1.39,.13,.22),vec3(.66,.22,.95),smoothstep(.38,.79,gas));
  vec3 gold = vec3(1.6,.65,.20);
  vec3 tint = mix(gold,rose,smoothstep(.12,.72,x+.42*warp.x));
  tint = mix(tint,vec3(.16,.62,1.),breaks.x*smoothstep(.32,.83,a));
  tint = mix(tint,vec3(1.,.26,.69),breaks.y*.64);
  vec3 emission = tint*light*(1.12-.65*x);
  emission += vec3(1.,.88,.63)*light*2.5*exp(-5.*length(p));
  emission += vec3(.85,.17,.29)*exp(-3.*length(p))*(.45+lace);
  // Dust obscures the central star and splits the two luminous lobes.
  float lane = abs(p.x+.21*p.y+.032*sin(p.y*18.)+.075*warp.x+.058*(lace-.5));
  float dust = (1.-smoothstep(.018,.092,lane))*(1.-smoothstep(.12,.39,abs(p.y)));
  emission *= 1.-.987*dust;
  float surge = flash*exp(-10.*abs(x-1.+flash));
  float pulse = sin(wave*3.14159)*exp(-12.*abs(x-wave*1.3));
  return emission*(1.+1.4*surge+1.65*pulse);
}

void main() {
  vec2 screen = vec2(aspect,1.);
  vec2 sky = coord*screen;
  vec2 center = mix(vec2(.145,.355),vec2(.181,.382),mobile);
  float scale = mix(min(.278,aspect*.153),aspect*.181,mobile);
  vec2 p = mat2(.44,.898,-.898,.44)*((coord-center)*screen/scale);
  float haze = clouds(sky*3.+time*.003);
  vec3 color = vec3(.015,.015,.044)+vec3(.24,.077,.19)*pow(haze,3.);
  float r = length(p);
  if (r<1.65) color += wings(p)*(1.-smoothstep(1.2,1.65,r));
  color = 1.-exp(-color);
  float field = stars(sky*50.,.22)+stars(sky*108.,.24)*.55+stars(sky*18.,.038);
  color += vec3(.8,.87,1.)*field+vec3(1.,.77,.55)*stars(sky*32.+6.,.078);
  color *= 1.-.61*smoothstep(.54,.68,coord.x)*(1.-mobile);
  gl_FragColor = vec4(color,1.);
}
