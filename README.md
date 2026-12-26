# Glass sphere shader

I started messing with GLSL in early 2025, and this is the coolest thing I've made so far, so I'm posting it. I wrote it in Shadertoy. I used AI to help me plan it and figure out why things broke. I didn't cheat. Smart people figured all of this out in the 90s (and like the 1850s if you consider Mr. Beer).

This was my first real shader. None of the ideas are mine, I worked through other people's articles and papers. I wrote up the whole process on [my blog](https://henryo.net/blog/glass-sphere-shader/).

![Glass sphere over a checkered floor, with the floor refracted upside down inside it](preview.png)

## Try it

You can go to [shadertoy.com/new](https://www.shadertoy.com/new), make a new shader, paste [`glass_sphere.frag`](glass_sphere.frag) into the box there and run it if you want. You can mess around with the code and see how it works.

## How it works

For every pixel, we fire a ray out of the camera and try to see what it hits. The way we do that is the signed distance function, SDF. We use that to figure out how far away the point we're looking at is from the surface of the object, in this case our sphere. Inside the sphere, we get a negative value back. It's 0 on the surface and positive outside.

We take that and run it through the march function, which we use to execute the sphere tracing. It moves the ray forward by the distance we get from the signed distance function, until it's touching the surface or has gone too far. The "sphere" in sphere tracing isn't the ball. It's the bubble of empty space around the ray, with that distance as its radius, so the ray can safely jump that far.

With the reflect function, we can make part of the ray bounce when it hits the glass. And with the refract function, part of it can bend too. The bent ray bends again when it leaves the back of the sphere. So this lets us approximate a lens. Well, I guess it is a lens. But you can see that it flips the floor upside down, which is pretty awesome. I didn't actually realize that it would do this until I made the floor texture.

There's also this thing called total internal reflection, where if the inside gets hit at a flat angle, it bounces right back.

When the light goes through the glass, it gets dimmer, and that's where the Beer-Lambert absorption comes in. We can give the glass a tint by picking absorption values.

## Settings

These are plain numbers in the code:

| Where | Value | What it does |
| --- | --- | --- |
| `march()` | `128` | Max steps per ray |
| `march()` | `40.0` | Distance where a ray gives up |
| `march()` | `0.001` | How close counts as a hit |
| `mainImage()` | `1.45` | Index of refraction, used in both `refract()` calls, so change them together (water is about 1.33, glass 1.5 to 1.6, diamond 2.42) |

## Sources

- Jamie Wong, [Ray Marching and Signed Distance Functions](https://jamie-wong.com/2016/07/15/ray-marching-signed-distance-functions/)
- Inigo Quilez, [distance functions](https://iquilezles.org/articles/distfunctions/) and [fog](https://iquilezles.org/articles/fog/)
- The Art of Code (Martijn Steinrucken), YouTube tutorials on raymarching and refraction
- John C. Hart, "Sphere Tracing: A Geometric Method for the Antialiased Ray Tracing of Implicit Surfaces" (1996)
- Christophe Schlick, "An Inexpensive BRDF Model for Physically-based Rendering" (1994)
