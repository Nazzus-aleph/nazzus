#!/usr/bin/env python3
"""
Generates the 5 required test receipts (§8, CONTEXTO-PROYECTO.md):
synthetic stand-ins for real photos, since none were on hand for this pass.
Covers all 5 required categories, including one deliberately degraded
(blur + low contrast + rotation) — the mandatory "low light" case.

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
        "01-merchandise-wholesale-vendor.png",
        [
            "WHOLESALE VENDOR XYZ",
            "Purchase Invoice",
            "",
            "Date: 2026-08-10",
            "Client: nazzus ecommerce",
            "",
            "Retro t-shirts x200         320,000",
            "Internal shipping included",
            "",
            "-----------------------------",
            "TOTAL: CRC 320,000",
        ],
    ),
    (
        "02-shipping-logistics.png",
        [
            "NATIONAL MAIL",
            "Shipping Receipt",
            "",
            "Date: 2026-08-11",
            "Tracking: CN-88213-CR",
            "",
            "National shipping x30 packages",
            "Zone: GAM",
            "",
            "-----------------------------",
            "TOTAL: CRC 68,000",
        ],
    ),
    (
        "03-advertising-meta-ads.png",
        [
            "Meta Ads",
            "Billing Summary",
            "",
            "Ad account: nazzus-hackathon",
            "Period: Aug 01-12 2026",
            "Campaign: August conversions",
            "",
            "Amount charged: CRC 65,000",
            "Payment method: **** 4471",
        ],
    ),
    (
        "04-marketplace-commission.png",
        [
            "Mercado Libre - Commissions",
            "Commission Detail",
            "",
            "Period: July 2026",
            "Sales processed: 18",
            "",
            "Total commission: CRC 45,000",
            "Cutoff date: 2026-08-05",
        ],
    ),
    (
        "05-low-light-blurry.png",
        [
            "GOOGLE ADS",
            "Payment Receipt",
            "",
            "Date: 2026-08-14",
            "Campaign: Q3 Branding",
            "",
            "Amount: CRC 250,000",
            "Status: Paid",
        ],
    ),
]

for filename, lines in receipts:
    path = render_receipt(filename, lines)
    print(f"Generated: {path}")

# Degrade the 5th one in place — this is the mandatory "low light" case
bad_light_path = os.path.join(OUT_DIR, "05-low-light-blurry.png")
degrade(bad_light_path, bad_light_path)
print(f"Degraded (blur/low-contrast/rotation): {bad_light_path}")
