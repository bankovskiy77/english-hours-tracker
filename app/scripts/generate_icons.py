from pathlib import Path
from math import cos, sin, pi
from PIL import Image, ImageDraw
OUTPUT = Path(__file__).resolve().parents[1] / "public"
OUTPUT.mkdir(parents=True, exist_ok=True)
for size in (192, 512):
    image = Image.new("RGB", (size, size))
    pixels = image.load()
    for y in range(size):
        ratio = y / max(1, size - 1)
        color = tuple(round(a + (b - a) * ratio) for a, b in zip((54, 23, 34), (30, 11, 18)))
        for x in range(size): pixels[x, y] = color
    draw = ImageDraw.Draw(image)
    center, outer, inner = size / 2, size * 0.35, size * 0.075
    points = []
    for index in range(8):
        angle = -pi / 2 + index * pi / 4
        radius = outer if index % 2 == 0 else inner
        points.append((center + cos(angle) * radius, center + sin(angle) * radius))
    draw.polygon(points, fill=(237, 207, 104))
    radius = size * 0.035
    draw.ellipse((center-radius, center-radius, center+radius, center+radius), fill=(248, 232, 157))
    image.save(OUTPUT / f"icon-{size}.png", optimize=True)
