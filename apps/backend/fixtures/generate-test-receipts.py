#!/usr/bin/env python3
"""
Fase 1 — generates the 5 required test receipts (§8, CONTEXTO-PROYECTO.md):
synthetic stand-ins for real photos, since none were on hand for this pass.
Covers all 5 required categories, including one deliberately degraded
(blur + low contrast + rotation) — the mandatory "mala luz" case.

Replace these with real phone photos before the final submission — the
brief penalizes a demo that only works on hand-picked clean inputs, and
synthetic renders are about as clean as it gets.
"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

FONT_PATH = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
OUT_DIR = os.path.join(os.path.dirname(__file__), "receipts")
os.makedirs(OUT_DIR, exist_ok=True)


def render_receipt(filename, lines, size=(500, 650), font_size=18):
    img = Image.new("RGB", size, color="white")
    draw = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT_PATH, font_size)
    y = 30
    for line in lines:
        draw.text((30, y), line, fill="black", font=font)
        y += font_size + 12
    path = os.path.join(OUT_DIR, filename)
    img.save(path)
    return path


def degrade(path, out_path):
    """Simulate a bad-lighting phone photo: blur, low contrast, slight rotation, noise."""
    img = Image.open(path).convert("RGB")
    img = img.rotate(-3, expand=True, fillcolor="white")
    img = img.filter(ImageFilter.GaussianBlur(radius=2.2))
    # Crush contrast to simulate poor lighting
    img = img.point(lambda p: 90 + p * 0.45)
    img.save(out_path)


receipts = [
    (
        "01-mercaderia-proveedor-mayorista.png",
        [
            "PROVEEDOR MAYORISTA XYZ",
            "Factura de Compra",
            "",
            "Fecha: 2026-08-10",
            "Cliente: nazzus ecommerce",
            "",
            "Camisetas retro x200        320,000",
            "Envio interno incluido",
            "",
            "-----------------------------",
            "TOTAL: CRC 320,000",
        ],
    ),
    (
        "02-envio-logistica.png",
        [
            "CORREO NACIONAL",
            "Comprobante de Envio",
            "",
            "Fecha: 2026-08-11",
            "Guia: CN-88213-CR",
            "",
            "Envio nacional x30 paquetes",
            "Zona: GAM",
            "",
            "-----------------------------",
            "TOTAL: CRC 68,000",
        ],
    ),
    (
        "03-publicidad-meta-ads.png",
        [
            "Meta Ads",
            "Resumen de facturacion",
            "",
            "Cuenta publicitaria: nazzus-hackathon",
            "Periodo: 01-12 Ago 2026",
            "Campana: Conversiones agosto",
            "",
            "Monto cobrado: CRC 65,000",
            "Metodo de pago: **** 4471",
        ],
    ),
    (
        "04-comision-marketplace.png",
        [
            "Mercado Libre - Comisiones",
            "Detalle de comision",
            "",
            "Periodo: Julio 2026",
            "Ventas procesadas: 18",
            "",
            "Comision total: CRC 45,000",
            "Fecha de corte: 2026-08-05",
        ],
    ),
    (
        "05-mala-luz-borroso.png",
        [
            "GOOGLE ADS",
            "Recibo de pago",
            "",
            "Fecha: 2026-08-14",
            "Campana: Branding Q3",
            "",
            "Monto: CRC 250,000",
            "Estado: Pagado",
        ],
    ),
]

for filename, lines in receipts:
    path = render_receipt(filename, lines)
    print(f"Generated: {path}")

# Degrade the 5th one in place — this is the mandatory "mala luz" case
bad_light_path = os.path.join(OUT_DIR, "05-mala-luz-borroso.png")
degrade(bad_light_path, bad_light_path)
print(f"Degraded (blur/low-contrast/rotation): {bad_light_path}")
