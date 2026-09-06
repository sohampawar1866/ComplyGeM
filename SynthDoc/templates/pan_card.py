"""
Income Tax Department PAN Card Generator (High-Fidelity Official Layout)
-----------------------------------------------------------------------
Generates authentic physical PAN card representation on scanned sheet with
navy ITD header, Ashoka emblem, hologram, Guilloche waves, photo, cursive signature,
2D QR code, and self-attestation endorsement.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from templates.helpers import draw_watermark, draw_qr_code, draw_national_emblem, draw_guilloche_pattern, draw_income_tax_logo

def generate_pan_card(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    
    draw_watermark(c, width, height)
    
    # Render physical PAN card on scanner bed
    card_w = 152 * mm
    card_h = 96 * mm
    card_x = (width - card_w) / 2
    card_y = height / 2 - card_h / 2 + 25 * mm
    
    # Outer Card Drop Shadow & Border
    c.setStrokeColor(colors.HexColor("#64748B"))
    c.setLineWidth(1)
    c.roundRect(card_x, card_y, card_w, card_h, 6, stroke=1, fill=0)
    
    # Card Background (Off-white / pale azure security base)
    c.setFillColor(colors.HexColor("#F0F7FF"))
    c.roundRect(card_x + 0.4 * mm, card_y + 0.4 * mm, card_w - 0.8 * mm, card_h - 0.8 * mm, 5.5, stroke=0, fill=1)
    
    # Guilloche Security Waves
    draw_guilloche_pattern(c, card_x + 1 * mm, card_y + 1 * mm, card_w - 2 * mm, card_h - 22 * mm, color_hex="#BAE6FD", alpha=0.4)
    
    # Top Navy Header Banner
    header_h = 22 * mm
    c.setFillColor(colors.HexColor("#0B2545"))
    c.roundRect(card_x + 0.8 * mm, card_y + card_h - header_h, card_w - 1.6 * mm, header_h - 0.8 * mm, 5, stroke=0, fill=1)
    
    # Ashoka Lion Emblem inside Header (Crisp White contrast on Navy, no white box)
    draw_national_emblem(c, card_x + 10 * mm, card_y + card_h - header_h + 3.5 * mm, size=38, is_white=True)
    
    # Center Bilingual Text using Mukta (zero tofu blocks)
    c.setFillColor(colors.white)
    c.setFont("MuktaBold", 8.5)
    c.drawCentredString(card_x + card_w / 2, card_y + card_h - 6.5 * mm, "आयकर विभाग / INCOME TAX DEPARTMENT")
    c.setFont("MuktaBold", 7.5)
    c.drawCentredString(card_x + card_w / 2, card_y + card_h - 11.5 * mm, "भारत सरकार / GOVT. OF INDIA")
    c.setFont("Mukta", 6.5)
    c.drawCentredString(card_x + card_w / 2, card_y + card_h - 16.5 * mm, "स्थायी लेखा संख्या कार्ड / Permanent Account Number Card")
    
    # Authentic Holographic Security Seal on Right with HD ITD Logo
    holo_w = 15 * mm
    holo_h = 15 * mm
    holo_x = card_x + card_w - holo_w - 3.5 * mm
    holo_y = card_y + card_h - header_h + 3.2 * mm
    c.setFillColor(colors.white)
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.setLineWidth(0.8)
    c.roundRect(holo_x, holo_y, holo_w, holo_h, 3, stroke=1, fill=1)
    draw_income_tax_logo(c, holo_x + 0.8 * mm, holo_y + 1.2 * mm, width_pt=38, height_pt=28)
    
    # Realistic Photo Box on Left (clean portrait silhouette)
    photo_x = card_x + 8 * mm
    photo_y = card_y + 24 * mm
    photo_w = 28 * mm
    photo_h = 36 * mm
    c.setStrokeColor(colors.HexColor("#94A3B8"))
    c.setFillColor(colors.HexColor("#E2E8F0"))
    c.rect(photo_x, photo_y, photo_w, photo_h, stroke=1, fill=1)
    # Draw stylized portrait silhouette
    c.setFillColor(colors.HexColor("#64748B"))
    head_r = 5.5 * mm
    head_cx = photo_x + photo_w / 2
    head_cy = photo_y + photo_h - 13 * mm
    c.circle(head_cx, head_cy, head_r, stroke=0, fill=1)
    # Shoulders
    p = c.beginPath()
    p.moveTo(head_cx - 10 * mm, photo_y + 4 * mm)
    p.curveTo(head_cx - 8 * mm, photo_y + 12 * mm, head_cx + 8 * mm, photo_y + 12 * mm, head_cx + 10 * mm, photo_y + 4 * mm)
    p.lineTo(head_cx + 10 * mm, photo_y + 1 * mm)
    p.lineTo(head_cx - 10 * mm, photo_y + 1 * mm)
    p.close()
    c.drawPath(p, fill=1, stroke=0)
    
    # Signature Box Below Photo
    sig_y = photo_y - 14 * mm
    c.rect(photo_x, sig_y, photo_w, 11 * mm, stroke=1, fill=0)
    c.setFont("Helvetica-Oblique", 8.5)
    c.setFillColor(colors.HexColor("#0F172A"))
    c.drawCentredString(photo_x + photo_w / 2, sig_y + 3.8 * mm, b["signatory_name"].split()[0])
    
    # Central Details with Mukta Bilingual Labels
    details_x = card_x + 42 * mm
    d_y = card_y + card_h - 30 * mm
    
    # Name
    c.setFont("Mukta", 6.8)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawString(details_x, d_y, "नाम / Name")
    sig_name = b["signatory_name"].upper()
    name_size = 8.5 if len(sig_name) <= 24 else (7.2 if len(sig_name) <= 32 else 6.2)
    c.setFont("MuktaBold", name_size)
    c.setFillColor(colors.black)
    c.drawString(details_x, d_y - 4.2 * mm, sig_name)
    
    # Father's Name
    d_y -= 11.5 * mm
    c.setFont("Mukta", 6.8)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawString(details_x, d_y, "पिता का नाम / Father's Name")
    father_name = b.get("father_name", "Vasant Deshmukh").upper()
    fath_size = 8.5 if len(father_name) <= 24 else (7.2 if len(father_name) <= 32 else 6.2)
    c.setFont("MuktaBold", fath_size)
    c.setFillColor(colors.black)
    c.drawString(details_x, d_y - 4.2 * mm, father_name)
    
    # Date of Birth / Incorporation
    d_y -= 11.5 * mm
    c.setFont("Mukta", 6.8)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawString(details_x, d_y, "जन्म तिथि / Date of Birth")
    c.setFont("MuktaBold", 8.5)
    c.setFillColor(colors.black)
    c.drawString(details_x, d_y - 4.2 * mm, b.get("dob", "14/08/1979"))
    
    # Permanent Account Number (Large, bold, tracking)
    d_y -= 13 * mm
    c.setFont("Mukta", 6.8)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawString(details_x, d_y, "स्थायी लेखा संख्या / Permanent Account Number")
    c.setFont("MuktaBold", 13)
    c.setFillColor(colors.HexColor("#0F172A"))
    # Format with space: ABCDE 1234 F
    pan_formatted = f"{b['pan'][:5]}  {b['pan'][5:9]}  {b['pan'][9]}"
    c.drawString(details_x, d_y - 6 * mm, pan_formatted)
    
    # 2D QR Code on Bottom Right
    qr_size = 32 * mm
    draw_qr_code(c, card_x + card_w - qr_size - 6 * mm, card_y + 14 * mm, qr_size, f"PAN:{b['pan']};NAME:{b['signatory_name']};DOB:{b.get('dob','14/08/1979')}")
    
    # Self-Attestation Block Below Card
    attest_y = card_y - 25 * mm
    c.setFont("Helvetica-Bold", 8.5)
    c.setFillColor(colors.HexColor("#1E3A8A"))
    c.drawCentredString(width / 2, attest_y, "SELF-ATTESTED COPY FOR GeM BID SUBMISSION")
    
    c.setFont("Helvetica-Oblique", 7.5)
    c.setFillColor(colors.HexColor("#334155"))
    c.drawCentredString(width / 2, attest_y - 4.5 * mm, "Certified as true copy of original PAN Card for Tender GEM/2026/CPCL/00871")
    
    c.setFont("Helvetica-Bold", 8)
    c.drawCentredString(width / 2, attest_y - 12 * mm, f"Sign:  _________________________  ({b['signatory_name']})")
    c.drawCentredString(width / 2, attest_y - 17 * mm, f"Date:  {b['commencement_date']}")
    
    c.showPage()
    c.save()
