// glass sphere sitting over a checkerboard.
// sphere tracing (Hart, 1996), Schlick fresnel, refract() does the snell stuff.

float sd(vec3 p)
{
    return length(p) - 1.0;
}

// tetrahedral normal, cheaper than 6 taps and it doesn't band
vec3 normalAt(vec3 p)
{
    vec2 h = vec2(1.0, -1.0) * 0.5773 * 0.001;
    return normalize(h.xyy * sd(p + h.xyy) +
                     h.yxy * sd(p + h.yxy) +
                     h.yyx * sd(p + h.yyx) +
                     h.xxx * sd(p + h.xxx));
}

// walk the ray until we're basically touching something.
// dir 1 = outside the ball, -1 = inside (flips sd so the step stays positive)
float march(vec3 ro, vec3 rd, float dir)
{
    float t = 0.0;
    for (int i = 0; i < 128; i++)
    {
        float d = sd(ro + rd * t) * dir;
        if (d < 0.001) return t;
        t += d;
        if (t > 40.0) break;      // nothing out here
    }
    return -1.0;
}

vec3 sky(vec3 d)
{
    return mix(vec3(0.8, 0.9, 1.0), vec3(0.2, 0.45, 0.9), sqrt(clamp(d.y, 0.0, 1.0)));
}

vec3 look(vec3 ro, vec3 rd)
{
    if (rd.y > -0.001) return sky(rd);

    float t = (-1.0 - ro.y) / rd.y;
    vec3 p = ro + rd * t;
    float c = mod(floor(p.x) + floor(p.z), 2.0);
    return mix(vec3(0.15), vec3(0.9), c) * exp(-0.03 * t);
}

void mainImage(out vec4 fragColor, in vec2 fragCoord)
{
    vec2 uv = (2.0 * fragCoord - iResolution.xy) / iResolution.y;

    float a = iTime * 0.3;
    vec3 ro = vec3(4.0 * sin(a), 1.0, 4.0 * cos(a));
    vec3 fw = normalize(-ro);
    vec3 rt = normalize(cross(vec3(0.0, 1.0, 0.0), fw));
    vec3 up = cross(fw, rt);
    vec3 rd = normalize(fw * 1.5 + uv.x * rt + uv.y * up);

    vec3 col = look(ro, rd);

    float t = march(ro, rd, 1.0);
    if (t > 0.0)
    {
        vec3 p = ro + rd * t;
        vec3 n = normalAt(p);

        vec3 mirror = look(p, reflect(rd, n));

        // enter the glass, then march from just under the skin so we
        // don't instantly re-hit the same surface
        vec3 rin = refract(rd, n, 1.0 / 1.45);
        vec3 q = p - n * 0.003;
        float tin = march(q, rin, -1.0);

        vec3 p2 = q + rin * tin;
        vec3 n2 = -normalAt(p2);
        vec3 rout = refract(rin, n2, 1.45);
        if (dot(rout, rout) < 1e-4) rout = reflect(rin, n2);   // total internal reflection

        // per-channel absorption over the path length inside
        vec3 glass = look(p2, rout) * exp(-tin * vec3(0.10, 0.03, 0.05));

        float f = 0.04 + 0.96 * pow(1.0 - max(dot(n, -rd), 0.0), 5.0);
        col = mix(glass, mirror, f);
    }

    fragColor = vec4(pow(col, vec3(1.0 / 2.2)), 1.0);
}
