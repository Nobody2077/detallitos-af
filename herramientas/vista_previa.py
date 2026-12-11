"""Imagen de vista previa (og:image) 1200x630 para cuando se comparte el link por WhatsApp o TikTok."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps

base = Path(sys.argv[1])
lienzo = Image.new("RGB", (1200, 630), "#7B2FF7")
d = ImageDraw.Draw(lienzo)
for y in range(630):  # degradado morado -> fucsia
    t = y / 629
    d.line([(0, y), (1200, y)], fill=(int(123 + (255 - 123) * t), int(47 + (60 - 47) * t), int(247 + (172 - 247) * t)))
fotos = ["heroe-arana", "kpop-gigante", "el-celeste"]
for i, (nombre, x, giro) in enumerate(zip(fotos, (170, 600, 1030), (-8, 0, 8))):
    f = ImageOps.fit(Image.open(base / f"img/fotos/{nombre}.webp").convert("RGB"), (330, 440) if i != 1 else (390, 520))
    marco = Image.new("RGBA", (f.width + 12, f.height + 12), "white")
    marco.paste(f, (6, 6))
    marco = marco.rotate(giro, expand=True, resample=Image.BICUBIC)
    lienzo.paste(marco, (x - marco.width // 2, 315 - marco.height // 2), marco)
lienzo.save(base / "img/compartir.jpg", "JPEG", quality=82, optimize=True)
print("ok", (base / "img/compartir.jpg").stat().st_size // 1024, "KB")
