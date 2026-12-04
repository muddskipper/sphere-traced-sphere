#define tries 100
#define too_far 30.0
#define touching 0.001
#define bend 1.55

float ball(vec3 p)
{
    return length(p) - 1.0;
}

vec3 which_way(vec3 p)
{
    vec2 tiny = vec2(0.001, 0.0);
    float x = ball(p + tiny.xyy) - ball(p - tiny.xyy);
    float y = ball(p + tiny.yxy) - ball(p - tiny.yxy);
    float z = ball(p + tiny.yyx) - ball(p - tiny.yyx);
    return normalize(vec3(x, y, z));
}

float walk(vec3 from, vec3 dir, float side)
{
    float gone = 0.0;
    for (int i = 0; i < tries; i++)
    {
        float gap = ball(from + dir * gone) * side;
        if (gap < touching) return gone;
        gone += gap;
        if (gone > too_far) break;
    }
    return -1.0;
}

vec3 world(vec3 from, vec3 dir)
{
    if (dir.y < -0.001)
    {
        float reach = (-1.0 - from.y) / dir.y;
        vec2 spot = (from + dir * reach).xz;
        float odd = mod(floor(spot.x) + floor(spot.y), 2.0);
        vec3 tile = mix(vec3(0.15), vec3(0.9), odd);
        return tile * exp(-0.03 * reach);
    }
    float high = clamp(dir.y, 0.0, 1.0);
    return mix(vec3(0.8, 0.9, 1.0), vec3(0.2, 0.45, 0.9), sqrt(high));
}

void mainImage(out vec4 pixel, in vec2 where)
{
    vec2 uv = (where - 0.5 * iResolution.xy) / iResolution.y;
    float spin = iTime * 0.3;
    vec3 cam = vec3(sin(spin) * 4.0, 1.0, cos(spin) * 4.0);
    vec3 ahead = normalize(-cam);
    vec3 right = normalize(cross(vec3(0, 1, 0), ahead));
    vec3 up = cross(ahead, right);
    vec3 look = normalize(ahead * 1.5 + right * uv.x + up * uv.y);
    float dist = walk(cam, look, 1.0);
    if (dist < 0.0)
    {
        pixel = vec4(pow(world(cam, look), vec3(0.4545)), 1.0);
        return;
    }
    vec3 hit = cam + look * dist;
    vec3 face = which_way(hit);
    vec3 bounced = world(hit, reflect(look, face));
    vec3 inward = refract(look, face, 1.0 / bend);
    vec3 start = hit - face * touching * 3.0;
    float thick = walk(start, inward, -1.0);
    vec3 through = world(hit, inward);
    if (thick >= 0.0)
    {
        vec3 back = start + inward * thick;
        vec3 back_face = -which_way(back);
        vec3 outward = refract(inward, back_face, bend);
        if (dot(outward, outward) < 0.0001) outward = reflect(inward, back_face);
        through = world(back, outward);
        through *= exp(-thick * vec3(0.10, 0.03, 0.05));
    }
    float straight = clamp(dot(-look, face), 0.0, 1.0);
    float shine = 0.04 + 0.96 * pow(1.0 - straight, 5.0);
    vec3 color = mix(through, bounced, shine);
    pixel = vec4(pow(color, vec3(0.4545)), 1.0);
}
