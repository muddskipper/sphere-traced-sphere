# Glass sphere shader

A raymarched glass ball floating over a checkered floor, written in GLSL for Shadertoy.

![Glass sphere over a checkered floor, with the floor refracted upside down inside it](preview.png)

## Try it

Go to [shadertoy.com/new](https://www.shadertoy.com/new), paste [`glass_sphere.frag`](glass_sphere.frag) over the default code and hit play. The camera slowly orbits the ball.

## How it works

There are no 3D models. For every pixel, the code fires a ray out of the camera and works out what it hits.

`sd()` is a signed distance function (SDF). It tells you how far any point is from the surface of the sphere: negative inside, zero on the surface, positive outside. `march()` uses that to sphere trace. It moves the ray forward by exactly that distance, over and over, until it's touching the surface or has gone too far. `normalAt()` gets the surface normal from how the SDF changes around a point.

When a ray hits the glass, part of it bounces off with `reflect()` and part of it bends in with `refract()`. The bent ray walks through the inside of the ball to the back wall and bends again on the way out, so the ball works like a lens and flips the floor upside down. If it hits the inside at too shallow an angle to get out (total internal reflection), it bounces back instead.

Light that goes through gets dimmer the more glass it crosses (Beer-Lambert absorption, with red absorbed the most, so the middle has a faint blue-green tint). Schlick's Fresnel approximation sets how much of each pixel is reflection and how much is the view through the glass: about 4% reflection head-on, almost all of it at the edges.

`look()` draws everything that isn't the ball: a checkered floor that fades with distance, and a gradient from `sky()`.

## Settings

These are plain numbers in the code:

| Where | Value | What it does |
| --- | --- | --- |
| `march()` | `128` | Max steps per ray |
| `march()` | `40.0` | Distance where a ray gives up |
| `march()` | `0.001` | How close counts as a hit |
| `mainImage()` | `1.45` | Index of refraction, used in both `refract()` calls, so change them together (water is about 1.33, glass 1.5 to 1.6, diamond 2.42) |

## Background

This was my first real shader. None of the ideas are mine. I worked through other people's articles and papers, and used AI a lot to help plan it and figure out why things broke. I wrote up the whole process on [my blog](https://henryo.net/blog/glass-sphere-shader/)
## Sources

- Jamie Wong, [Ray Marching and Signed Distance Functions](https://jamie-wong.com/2016/07/15/ray-marching-signed-distance-functions/)
- Inigo Quilez, [distance functions](https://iquilezles.org/articles/distfunctions/) and [fog](https://iquilezles.org/articles/fog/)
- The Art of Code (Martijn Steinrucken), YouTube tutorials on raymarching and refraction
- John C. Hart, "Sphere Tracing: A Geometric Method for the Antialiased Ray Tracing of Implicit Surfaces" (1996)
- Christophe Schlick, "An Inexpensive BRDF Model for Physically-based Rendering" (1994)
