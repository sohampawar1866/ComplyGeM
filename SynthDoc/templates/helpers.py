"""
Helper functions for High-Fidelity Government Document Generation
------------------------------------------------------------------
Draws watermarks, 2D QR codes, 1D Code-128 barcodes, authentic government emblems,
official bank logos (SBI, HDFC, ICICI), Guilloche security patterns, stamps,
and Non-Judicial Stamp Paper headers with true bilingual typography (Mukta font).
"""

import os
import math
from reportlab.lib import colors
from reportlab.graphics.barcode import qr, code128
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

# Register Bilingual Fonts (Mukta: OFL Devanagari + Latin support)
ASSETS_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "assets"))
FONT_DIR = os.path.join(ASSETS_DIR, "fonts")
LOGOS_DIR = os.path.join(ASSETS_DIR, "logos")

MUKTA_REGULAR = os.path.join(FONT_DIR, "Mukta-Regular.ttf")
MUKTA_BOLD = os.path.join(FONT_DIR, "Mukta-Bold.ttf")

try:
    if os.path.exists(MUKTA_REGULAR):
        pdfmetrics.registerFont(TTFont("Mukta", MUKTA_REGULAR))
    if os.path.exists(MUKTA_BOLD):
        pdfmetrics.registerFont(TTFont("MuktaBold", MUKTA_BOLD))
except Exception:
    pass

# Authentic Official Asset Paths
EMBLEM_OF_INDIA_PATH = os.path.join(LOGOS_DIR, "emblem_of_india.png")
EMBLEM_OF_INDIA_WHITE_PATH = os.path.join(LOGOS_DIR, "emblem_of_india_white.png")
SBI_LOGO_PATH = os.path.join(LOGOS_DIR, "sbi_logo.png")
HDFC_LOGO_PATH = os.path.join(LOGOS_DIR, "hdfc_logo.png")
ICICI_LOGO_PATH = os.path.join(LOGOS_DIR, "icici_logo.png")
BIS_LOGO_PATH = os.path.join(LOGOS_DIR, "bis_logo.png")
ESIC_LOGO_PATH = os.path.join(LOGOS_DIR, "esic_logo.png")
EPFO_LOGO_PATH = os.path.join(LOGOS_DIR, "epfo_logo.png")
INCOME_TAX_LOGO_PATH = os.path.join(LOGOS_DIR, "income_tax_logo.png")
MAKE_IN_INDIA_LOGO_PATH = os.path.join(LOGOS_DIR, "make_in_india.png")
MSME_LOGO_PATH = os.path.join(LOGOS_DIR, "msme_logo.png")

def draw_watermark(c, width, height, *args, **kwargs):
    """Watermark disabled for clean OCR parsing and document verification."""
    pass

def draw_qr_code(c, x, y, size_pt, content_str):
    """Draws a 2D QR code at (x, y) with specified point dimensions."""
    qr_code = qr.QrCodeWidget(content_str)
    bounds = qr_code.getBounds()
    w = bounds[2] - bounds[0]
    h = bounds[3] - bounds[1]
    if w <= 0 or h <= 0:
        return
    d = Drawing(size_pt, size_pt, transform=[size_pt / w, 0, 0, size_pt / h, 0, 0])
    d.add(qr_code)
    renderPDF.draw(d, c, x, y)

def draw_barcode_128(c, x, y, text, height_pt=20, width_mult=1.0):
    """Draws a Code-128 1D barcode on canvas."""
    try:
        b = code128.Code128(str(text), barHeight=height_pt, barWidth=width_mult)
        b.drawOn(c, x, y)
    except Exception as e:
        pass

def draw_national_emblem(c, x, y, size=35, is_white=False):
    """Draws the authentic State Emblem of India (Lion Capital of Ashoka with Satyameva Jayate)."""
    img_path = EMBLEM_OF_INDIA_WHITE_PATH if (is_white and os.path.exists(EMBLEM_OF_INDIA_WHITE_PATH)) else EMBLEM_OF_INDIA_PATH
    if os.path.exists(img_path):
        c.saveState()
        # Emblem of India aspect ratio ~ 2292 x 3653 (width / height = 0.6274)
        h = size
        w = size * 0.6274
        c.drawImage(img_path, x - w / 2, y, width=w, height=h, preserveAspectRatio=True, mask='auto')
        c.restoreState()
    else:
        c.saveState()
        c.setFont("MuktaBold", 8)
        c.drawCentredString(x, y + size / 2, "सत्यमेव जयते")
        c.restoreState()

def draw_bis_logo(c, x, y, size=40):
    """Draws authentic Bureau of Indian Standards (BIS) logo."""
    if os.path.exists(BIS_LOGO_PATH):
        c.saveState()
        # BIS aspect ratio ~ 1500 x 1059 (1.416)
        w = size
        h = size / 1.4164
        c.drawImage(BIS_LOGO_PATH, x - w / 2, y - h / 2, width=w, height=h, preserveAspectRatio=True, mask='auto')
        c.restoreState()
    else:
        c.saveState()
        c.setFont("MuktaBold", 8)
        c.drawString(x, y, "BIS मानकः पथप्रदर्शकः")
        c.restoreState()

def draw_esic_logo(c, x, y, size=40):
    """Draws authentic Employees' State Insurance Corporation (ESIC) logo."""
    if os.path.exists(ESIC_LOGO_PATH):
        c.saveState()
        c.drawImage(ESIC_LOGO_PATH, x - size / 2, y - size / 2, width=size, height=size, preserveAspectRatio=True, mask='auto')
        c.restoreState()
    else:
        c.saveState()
        c.setFont("MuktaBold", 8)
        c.drawString(x, y, "ESIC क.रा.बी.नि.")
        c.restoreState()

def draw_epfo_logo(c, x, y, size=40):
    """Draws authentic Employees' Provident Fund Organisation (EPFO) logo."""
    if os.path.exists(EPFO_LOGO_PATH):
        c.saveState()
        c.drawImage(EPFO_LOGO_PATH, x - size / 2, y - size / 2, width=size, height=size, preserveAspectRatio=True, mask='auto')
        c.restoreState()
    else:
        c.saveState()
        c.setFont("MuktaBold", 8)
        c.drawString(x, y, "EPFO")
        c.restoreState()

def draw_msme_logo(c, x, y, size=40):
    """Draws authentic Ministry of MSME official color logo."""
    if os.path.exists(MSME_LOGO_PATH):
        c.saveState()
        c.drawImage(MSME_LOGO_PATH, x - size / 2, y - size / 2, width=size, height=size, preserveAspectRatio=True, mask='auto')
        c.restoreState()
    else:
        c.saveState()
        c.setFont("MuktaBold", 8)
        c.drawString(x, y, "MSME सूक्ष्म लघु मध्यम उद्यम")
        c.restoreState()

def draw_income_tax_logo(c, x, y, width_pt=40, height_pt=30):
    """Draws official Income Tax Department emblem."""
    if os.path.exists(INCOME_TAX_LOGO_PATH):
        c.saveState()
        c.drawImage(INCOME_TAX_LOGO_PATH, x, y, width=width_pt, height=height_pt, preserveAspectRatio=True, mask='auto')
        c.restoreState()

def draw_make_in_india_logo(c, x, y, width_pt=50, height_pt=25):
    """Draws authentic DPIIT Make in India gear lion emblem."""
    if os.path.exists(MAKE_IN_INDIA_LOGO_PATH):
        c.saveState()
        c.drawImage(MAKE_IN_INDIA_LOGO_PATH, x, y, width=width_pt, height=height_pt, preserveAspectRatio=True, mask='auto')
        c.restoreState()

def draw_bank_logo(c, x, y, bank_name="State Bank of India", size=18*mm):
    """Draws authentic bank logo (SBI keyhole roundel, HDFC Bank, ICICI Bank)."""
    b_upper = str(bank_name).upper()
    c.saveState()
    
    if "STATE BANK" in b_upper or "SBI" in b_upper:
        if os.path.exists(SBI_LOGO_PATH):
            c.drawImage(SBI_LOGO_PATH, x - size / 2, y - size / 2, width=size, height=size, preserveAspectRatio=True, mask='auto')
        else:
            c.setFillColor(colors.HexColor("#1A73E8"))
            c.circle(x, y, size / 2, stroke=0, fill=1)
    elif "HDFC" in b_upper:
        if os.path.exists(HDFC_LOGO_PATH):
            # Aspect ratio 1205 x 209 ~ 5.76
            w = size * 1.6
            h = w / 5.76
            c.drawImage(HDFC_LOGO_PATH, x - w / 2, y - h / 2, width=w, height=h, preserveAspectRatio=True, mask='auto')
        else:
            c.setFillColor(colors.HexColor("#004C8F"))
            c.rect(x - size / 2, y - size / 2, size, size, fill=1, stroke=0)
    elif "ICICI" in b_upper:
        if os.path.exists(ICICI_LOGO_PATH):
            # Aspect ratio 1265 x 255 ~ 4.96
            w = size * 1.6
            h = w / 4.96
            c.drawImage(ICICI_LOGO_PATH, x - w / 2, y - h / 2, width=w, height=h, preserveAspectRatio=True, mask='auto')
        else:
            c.setFillColor(colors.HexColor("#A82222"))
            c.circle(x, y, size / 2, stroke=0, fill=1)
    else:
        if os.path.exists(SBI_LOGO_PATH):
            c.drawImage(SBI_LOGO_PATH, x - size / 2, y - size / 2, width=size, height=size, preserveAspectRatio=True, mask='auto')
        else:
            c.setFillColor(colors.HexColor("#1E3A8A"))
            c.circle(x, y, size / 2, stroke=0, fill=1)
            
    c.restoreState()

def draw_guilloche_pattern(c, x, y, width, height, color_hex="#E0F2FE", alpha=0.35):
    """Draws security wave Guilloche lines behind cheques and PAN cards."""
    c.saveState()
    c.setStrokeColor(colors.HexColor(color_hex))
    c.setLineWidth(0.4)
    step = 5
    for offset in range(0, int(height), step):
        p = c.beginPath()
        p.moveTo(x, y + offset)
        for dx in range(0, int(width), 8):
            dy = math.sin((dx + offset) * 0.08) * 3
            p.lineTo(x + dx, y + offset + dy)
        c.drawPath(p, stroke=1, fill=0)
    c.restoreState()

def draw_stamp(c, x, y, text1="VERIFIED & APPROVED", text2="GEM STATUTORY AUDIT", color_hex="#1B5E20", angle=12):
    """Draws realistic boxed verification stamp."""
    c.saveState()
    stamp_color = colors.HexColor(color_hex)
    c.setStrokeColor(stamp_color)
    c.setFillColor(stamp_color)
    c.translate(x, y)
    c.rotate(angle)
    
    c.setLineWidth(1.8)
    c.roundRect(-55, -22, 110, 44, 4, stroke=1, fill=0)
    c.setLineWidth(0.8)
    c.roundRect(-52, -19, 104, 38, 3, stroke=1, fill=0)
    
    c.setFont("Helvetica-Bold", 7.5)
    c.drawCentredString(0, 6, text1)
    c.setFont("Helvetica", 6)
    c.drawCentredString(0, -5, text2)
    c.setFont("Helvetica-Oblique", 5.5)
    c.drawCentredString(0, -13, "GOVERNMENT e-MARKETPLACE")
    c.restoreState()

def draw_cancelled_cheque_stamp(c, width, height):
    """Draws bold red parallel lines with CANCELLED across a cheque."""
    c.saveState()
    red = colors.Color(0.85, 0.1, 0.1, alpha=0.75)
    c.setStrokeColor(red)
    c.setFillColor(red)
    c.translate(width / 2, height / 2)
    c.rotate(22)
    
    c.setLineWidth(3)
    c.line(-190, 22, 190, 22)
    c.line(-190, -22, 190, -22)
    c.setFont("Helvetica-Bold", 34)
    c.drawCentredString(0, -10, "CANCELLED")
    c.restoreState()

def draw_stamp_paper_header(c, width, height, state_name="MAHARASHTRA", value_inr=100):
    """Draws authentic Indian Non-Judicial Stamp Paper header with genuine bilingual typography."""
    c.saveState()
    margin = 15 * mm
    top_y = height - 12 * mm
    
    # Ornate outer border
    c.setStrokeColor(colors.HexColor("#7B1FA2"))
    c.setLineWidth(1.5)
    c.rect(margin, top_y - 45 * mm, width - 2 * margin, 45 * mm, fill=0, stroke=1)
    c.setLineWidth(0.6)
    c.rect(margin + 1.2 * mm, top_y - 43.8 * mm, width - 2 * margin - 2.4 * mm, 42.6 * mm, fill=0, stroke=1)
    
    # Authentic Ashok Stambh in center of stamp header
    draw_national_emblem(c, width / 2, top_y - 32 * mm, size=44)
    
    # Top arch text using MuktaBold for Devanagari Hindi
    c.setFillColor(colors.HexColor("#7B1FA2"))
    c.setFont("MuktaBold", 11)
    c.drawCentredString(width / 2, top_y - 8 * mm, "भारत INDIA")
    c.setFont("MuktaBold", 9.5)
    c.drawCentredString(width / 2, top_y - 13 * mm, "भारतीय गैर न्यायिक / INDIA NON JUDICIAL")
    
    # State & Denomination
    c.setFont("MuktaBold", 11)
    hindi_state = "महाराष्ट्र" if "MAHARASHTRA" in state_name.upper() else state_name
    c.drawString(margin + 8 * mm, top_y - 20 * mm, f"{hindi_state} {state_name.upper()}")
    c.drawString(margin + 8 * mm, top_y - 28 * mm, f"₹ {value_inr}")
    
    c.setFont("Helvetica-Bold", 10)
    c.drawRightString(width - margin - 8 * mm, top_y - 20 * mm, "ONE HUNDRED RUPEES")
    c.drawRightString(width - margin - 8 * mm, top_y - 28 * mm, f"Rs. {value_inr}")
    
    # Serial Number & Stamp Vendor info
    c.setFont("Courier-Bold", 8)
    c.setFillColor(colors.HexColor("#1A202C"))
    c.drawString(margin + 8 * mm, top_y - 38 * mm, "STAMP REF: MH-2026-NJS-00984128")
    c.drawRightString(width - margin - 8 * mm, top_y - 38 * mm, "E-STAMP VERIFIED (GRAS PORTAL)")
    
    c.restoreState()
