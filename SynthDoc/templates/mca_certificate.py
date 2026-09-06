"""
Ministry of Corporate Affairs (MCA21) Certificate of Incorporation Generator
----------------------------------------------------------------------------
Generates official Certificate of Incorporation issued by Registrar of Companies (ROC)
under Section 7 of the Companies Act, 2013 and Rule 18 of the Companies (Incorporation) Rules.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_national_emblem, draw_stamp, draw_qr_code

def generate_mca_certificate(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 20 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # Header Section
    top_y = height - 16 * mm
    draw_national_emblem(c, width / 2, top_y - 19 * mm, size=54)
    
    c.setFillColor(colors.black)
    c.setFont("MuktaBold", 11.5)
    c.drawCentredString(width / 2, top_y - 23.5 * mm, "भारत सरकार / GOVERNMENT OF INDIA")
    c.setFont("MuktaBold", 10)
    c.drawCentredString(width / 2, top_y - 28 * mm, "कारपोरेट कार्य मंत्रालय / MINISTRY OF CORPORATE AFFAIRS")
    c.setFont("Mukta", 8.5)
    c.drawCentredString(width / 2, top_y - 32.5 * mm, f"कम्पनी रजिस्ट्रार कार्यालय / Office of the Registrar of Companies, {b.get('district', 'Mumbai')}")
    
    # Title
    curr_y = top_y - 38 * mm
    c.setFont("Helvetica-Bold", 12.5)
    c.drawCentredString(width / 2, curr_y, "Certificate of Incorporation")
    c.setFont("Helvetica", 7.5)
    c.drawCentredString(width / 2, curr_y - 4.5 * mm, "[Pursuant to sub-section (2) of section 7 and sub-section (1) of section 8 of the Companies Act, 2013")
    c.drawCentredString(width / 2, curr_y - 8 * mm, "and rule 18 the Companies (Incorporation) Rules, 2014]")
    
    c.setLineWidth(0.8)
    c.line(margin, curr_y - 12 * mm, width - margin, curr_y - 12 * mm)
    
    # Certificate Text Body
    curr_y -= 22 * mm
    cin = b.get("cin", "U28112MH2018PTC304123")
    inc_date = b.get("incorporation_date", "15/06/2018")
    mca_comp = b.get("mca_company_name", b["name"]).upper()
    
    style_mca = ParagraphStyle('McaText', fontName='Helvetica', fontSize=8.5, leading=12, textColor=colors.black)
    style_mca_bold = ParagraphStyle('McaBold', fontName='Helvetica-Bold', fontSize=9, leading=12, textColor=colors.black)
    style_addr_val = ParagraphStyle('McaAddrVal', fontName='Helvetica', fontSize=7.5, leading=9.5, textColor=colors.black)
    
    # Paras
    p1 = Paragraph(f"I hereby certify that <b>{mca_comp}</b> is incorporated on this <b>{inc_date}</b> under the Companies Act, 2013 (18 of 2013) and that the company is limited by shares.", style_mca)
    pw, ph = p1.wrapOn(c, content_w, 60 * mm)
    p1.drawOn(c, margin, curr_y - ph)
    curr_y -= ph + 5 * mm
    
    p2 = Paragraph(f"Corporate Identity Number (CIN) :  <b>{cin}</b>", style_mca_bold)
    pw, ph = p2.wrapOn(c, content_w, 20 * mm)
    p2.drawOn(c, margin, curr_y - ph)
    curr_y -= ph + 4 * mm
    
    p3 = Paragraph(f"The Permanent Account Number (PAN) of the company is :  <b>{b['pan']}</b>", style_mca)
    pw, ph = p3.wrapOn(c, content_w, 20 * mm)
    p3.drawOn(c, margin, curr_y - ph)
    curr_y -= ph + 3 * mm
    
    p4 = Paragraph(f"The Tax Deduction and Collection Account Number (TAN) is :  <b>MUMC09124D</b>", style_mca)
    pw, ph = p4.wrapOn(c, content_w, 20 * mm)
    p4.drawOn(c, margin, curr_y - ph)
    curr_y -= ph + 5 * mm
    
    p5 = Paragraph(f"Given under my hand at {b['city']} this {inc_date}.", style_mca)
    pw, ph = p5.wrapOn(c, content_w, 20 * mm)
    p5.drawOn(c, margin, curr_y - ph)
    curr_y -= ph + 8 * mm
    
    # Registered Office Address Box
    addr_str = f"{b.get('door_no','Plot 14')}, {b.get('premises','MIDC')}, {b['city']}, {b['district']}, {b['state']} - {b['pincode']}, India"
    addr_p = Paragraph(f"<b>Registered Office Address as per ROC Records:</b><br/>{addr_str}", style_addr_val)
    ap_w, ap_h = addr_p.wrapOn(c, content_w - 6 * mm, 30 * mm)
    box_h = ap_h + 6 * mm
    c.setLineWidth(0.6)
    c.setStrokeColor(colors.black)
    c.rect(margin, curr_y - box_h, content_w, box_h, fill=0, stroke=1)
    addr_p.drawOn(c, margin + 3 * mm, curr_y - box_h + 3 * mm)
    curr_y -= box_h + 8 * mm
    
    # QR Code for MCA21 V3 verification
    curr_y -= 32 * mm
    draw_qr_code(c, margin + 5 * mm, curr_y - 20 * mm, 24 * mm, f"https://www.mca.gov.in/mcafoportal/companyLLPMasterData.do?cin={cin}")
    
    # Registrar of Companies Signatory
    roc_x = width - margin - 70 * mm
    c.setFont("Helvetica-Bold", 8)
    c.drawString(roc_x, curr_y - 5 * mm, f"Registrar of Companies")
    c.setFont("Helvetica", 7.5)
    c.drawString(roc_x, curr_y - 9.5 * mm, f"ROC - {b.get('district', 'Mumbai')}")
    c.drawString(roc_x, curr_y - 13.5 * mm, f"Ministry of Corporate Affairs")
    
    # Verification Stamp
    draw_stamp(c, roc_x + 25 * mm, curr_y - 26 * mm, text1="MCA21 RECORD ACTIVE", text2=f"CIN: {cin[:12]}...", color_hex="#1B5E20", angle=-4)
    
    # Footer Notice
    c.setFont("Helvetica-Oblique", 6.8)
    c.setFillColor(colors.HexColor("#555555"))
    c.drawCentredString(width / 2, 16 * mm, "Note: The corresponding form has been approved by the Registrar of Companies and this certificate is digitally generated.")
    
    c.showPage()
    c.save()
