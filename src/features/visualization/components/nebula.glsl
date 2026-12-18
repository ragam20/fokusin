void main() {
  vec2 p = (coord-.5)*vec2(aspect,1.);
  vec2 source = mix(vec2(.125,.255),vec2(.10,.37),mobile);
  vec2 d = (coord-source)*vec2(aspect,1.);
  float r = length(d);
  float pulse = exp(-18.*abs(r-wave*1.35))*sin(3.14159*wave);
  float bloom = flash*exp(-12.*abs(r-(1.-flash)*.52));
  // Independent layers drift and curl around each other.
  vec2 drift = time*vec2(.008,-.005);
  vec2 warp = vec2(clouds(p*3.+drift), clouds(p*3.4-drift+6.))-.5;
  vec2 gas = p + .34*warp;
  float mist = clouds(gas*6.+drift+14.);
  float dust = clouds(gas*11.-drift*.65+4.);
  float lane = coord.y-.15-.98*coord.x+.54*warp.y+.17*warp.x;
  float veil = exp(-3.8*abs(lane));
  float rim = exp(-16.*abs(lane+.05));
  float core = exp(-6.*r);
  float depth = smoothstep(.27,.71,mist+.38*(dust-.5));
  float light = (.16+depth*1.5)*(veil*.67+rim*.4+core*.98);
  float shade = smoothstep(.32,.65,dust+.23*(mist-.5));
  vec3 blue = vec3(.05,.55,.97);
  vec3 pink = vec3(.99,.135,.56);
  vec3 violet = vec3(.34,.105,.77);
  vec3 dye = mix(violet,pink,smoothstep(-.08,.17,lane+mist*.26-.1));
  dye = mix(dye,blue,smoothstep(.035,.21,-lane+warp.x*.36+core*.16));
  dye = mix(dye, blue, breaks.x*.72);
  dye = mix(dye, mix(violet,pink,.32), breaks.y*.72);
  vec3 color = vec3(.009,.017,.049)+vec3(.055,.069,.22)*mist*mist;
  color += dye*light*(.18+.92*shade);
  color += vec3(.43,.81,1.)*core*depth*(.3+shade)+vec3(.44,.37,.55)*pow(light,3.)*.19;
  color *= (1.-.32*core)*(1.+.85*pulse+1.25*bloom);
  color = (1.-exp(-color))*(1.-.22*breaks.y);
  float field = stars(p*45.,.13)+.57*stars(p*88.,.17)+.85*stars(p*18.,.036);
  color += vec3(.79,.88,1.)*field*(.6+veil*.64);
  color += vec3(.92,.82,1.)*stars(p*64.+drift*2.,.095)*veil;
  color += vec3(.84,.77,1.)*stars(p*109.,.31)*min(1.,core+.55*rim);
  // A compact starburst lights the nearby gas.
  float rays = exp(-1300.*min(abs(d.x),abs(d.y)))*exp(-28.*r);
  color += vec3(.72,.92,1.)*(exp(-125.*r)*1.45+.64*rays+.24*exp(-21.*r));
  color *= 1.-mobile*.43*(1.-smoothstep(.11,.25,coord.y));
  float panel = smoothstep(.55,.70,coord.x)*(1.-mobile);
  color *= 1.-.65*panel;
  gl_FragColor = vec4(color,1.);
}
