"""Imagen de vista previa (og:image) 1200x630 para cuando se comparte el link por WhatsApp o TikTok.
Tres ramos en ARCO (como en la página), sobre el degradado morado-fucsia de la marca.
Uso: py herramientas/vista_previa.py <carpeta detallitos-af>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageOps

base = Path(sys.argv[1])
lienzo = Image.new("RGB", (1200, 630), "#7B2FF7")
d = ImageDraw.Draw(lienzo)
for y in range(630):  # degradado morado -> fucsia
    t = y / 629
    d.line([(0, y), (1200, y)], fill=(int(123 + (255 - 123) * t), int(47 + (60 - 47) * t), int(247 + (172 - 247) * t)))

def arco(w, h, radio_abajo=22):
    """Máscara: semicírculo arriba (radio = mitad del ancho) y esquinas redondeadas abajo."""
    m = Image.new("L", (w, h), 0)
    g = ImageDraw.Draw(m)
    g.pieslice([0, 0, w - 1, w - 1], 180, 360, fill=255)               # media luna de arriba
    g.rounded_rectangle([0, w // 2, w - 1, h - 1], radio_abajo, fill=255)
    g.rectangle([0, w // 2, w - 1, h - 1 - radio_abajo], fill=255)      # sin redondeo donde se unen
    return m

fotos = [("heroe-arana", 170, (300, 440)), ("kpop-gigante", 600, (370, 540)), ("el-celeste", 1030, (300, 440))]
for nombre, x, (w, h) in fotos:
    f = ImageOps.fit(Image.open(base / f"img/fotos/{nombre}.webp").convert("RGB"), (w, h), centering=(0.5, 0.45))
    m = arco(w, h)
    # sombra con caída (como en la página): la misma forma, oscura, desenfocada y corrida hacia abajo
    sombra = Image.new("RGBA", (w + 120, h + 120), (0, 0, 0, 0))
    sombra.paste((20, 5, 35, 150), (60, 85), m)
    sombra = sombra.filter(ImageFilter.GaussianBlur(24))
    y = 315 - h // 2 + (10 if w < 370 else 0)
    lienzo.paste(sombra, (x - w // 2 - 60, y - 60), sombra)
    lienzo.paste(f, (x - w // 2, y), m)
lienzo.save(base / "img/compartir.jpg", "JPEG", quality=82, optimize=True)
print("ok", (base / "img/compartir.jpg").stat().st_size // 1024, "KB")
