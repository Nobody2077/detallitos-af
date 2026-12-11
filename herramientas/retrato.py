"""«Modo retrato» para las fotos de Detallitos: el ramo queda nítido y el fondo se desenfoca y se tiñe
de un color vivo. No inventa nada (sin IA generativa): rembg solo da la máscara de dónde está el ramo.

Ventaja sobre recortar: el papel translúcido y los bordes difíciles no quedan "mordidos"; si la máscara
se equivoca un poco, el error cae en una zona desenfocada y casi no se nota.

Uso: python -I retrato.py <carpeta fuentes> <carpeta salida>
La lista de fotos está abajo (FOTOS): archivo, caja de recorte, color del fondo, nombre de salida.
La caja deja FUERA lo que no debe salir: el precio escrito encima, el celular con un chat, piernas, etc.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps, ImageFilter, ImageEnhance, ImageChops
from rembg import remove, new_session

FOTOS = [
    # K-pop (morado eléctrico)
    ("nuevas/N5.jpg", (0, 0, 1198, 1350), "#B23CFF", "kpop-gigante"),
    ("ramo-graduacion-lila.jpg", (0, 90, 900, 1440), "#B23CFF", "kpop-lavanda"),
    ("ramos-tienda-dos.jpg", (0, 110, 720, 1150), "#E040FB", "kpop-algodon"),
    ("ramos-tienda-dos.jpg", (700, 190, 1280, 1150), "#E040FB", "kpop-caramelo"),
    # Superhéroes (rojo)
    ("nuevas/N1.jpg", (0, 0, 797, 1600), "#FF2E63", "heroe-arana"),
    ("nuevas/N3.jpg", (0, 0, 1080, 1120), "#FF2E63", "heroe-murcielago"),
    # Para él (azul rey) — provisional: cortadas arriba del precio escrito
    ("nuevas/N4.jpg", (0, 0, 1080, 1090), "#2E6BFF", "el-dorado"),
    ("nuevas/N6.jpg", (0, 0, 1080, 1190), "#2E6BFF", "el-celeste"),
    ("nuevas/N9.jpg", (0, 0, 1198, 1330), "#2E6BFF", "el-negro"),
    # Rosas eternas (turquesa)
    ("nuevas/N0.jpg", (0, 0, 1080, 1030), "#00B3C7", "rosas-mariposa"),
    ("nuevas/N2.jpg", (0, 0, 1080, 1090), "#00B3C7", "rosas-peluche"),
]


def retrato(sesion, foto, color):
    # 1) máscara del ramo (blanco = ramo), con borde suavizado
    m = remove(foto, session=sesion, only_mask=True, post_process_mask=False)
    m = m.point(lambda v: 0 if v < 20 else min(255, int((v - 20) * 1.8)))
    m = m.filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6))
    # 2) fondo: muy desenfocado, más oscuro y teñido del color de la categoría
    fondo = ImageEnhance.Brightness(foto.filter(ImageFilter.GaussianBlur(28))).enhance(0.55)
    tinte = Image.new("RGB", foto.size, color)
    fondo = ImageChops.blend(fondo, ImageChops.multiply(fondo, tinte).point(lambda v: min(255, int(v * 1.9))), 0.75)
    # 3) el ramo con un poquito más de vida (no se inventa nada)
    ramo = ImageEnhance.Color(ImageEnhance.Contrast(foto).enhance(1.06)).enhance(1.12)
    return Image.composite(ramo, fondo, m)


if __name__ == "__main__":
    src, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    sesion = new_session("birefnet-general")
    for archivo, caja, color, nombre in FOTOS:
        foto = ImageOps.exif_transpose(Image.open(src / archivo)).convert("RGB").crop(caja)
        foto.thumbnail((900, 1200))
        final = retrato(sesion, foto, color)
        final.save(out / f"{nombre}.webp", "WEBP", quality=80, method=6)  # sin EXIF
        print(nombre, final.size, (out / f"{nombre}.webp").stat().st_size // 1024, "KB")
