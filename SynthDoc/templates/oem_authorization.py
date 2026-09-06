"""
OEM Manufacturer's Authorization Form (MAF) Generator
-----------------------------------------------------
Generates official OEM Authorization Certificate required on GeM for authorized
channel partners / distributors bidding on CPCL / BPCL procurement tenders.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_stamp

def generate_oem_authorization(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 20 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # OEM Letterhead Header
    top_y = height - 25 * mm
    c.setFillColor(colors.HexColor("#0F172A"))
    c.setFont("Helvetica-Bold", 14)
    oem_name = "BHARAT HEAVY ENGINEERING CORP (OEM DIVISION)"
    c.drawCentredString(width / 2, top_y, oem_name)
    
    c.setFont("Helvetica", 7.5)
    c.setFillColor(colors.HexColor("#475569"))
    c.drawCentredString(width / 2, top_y - 4.5 * mm, "Corporate Office: Heavy Engineering Complex, Kanjurmarg West, Mumbai - 400078")
    c.drawCentredString(width / 2, top_y - 8 * mm, "CIN: L29100MH1985PLC036421 | Phone: +91 22 6120 4400 | Web: www.bhec-india.com")
    
    c.setLineWidth(1)
    c.setStrokeColor(colors.HexColor("#CBD5E1"))
    c.line(margin, top_y - 12 * mm, width - margin, top_y - 12 * mm)
    
    # Title
    curr_y = top_y - 22 * mm
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(width / 2, curr_y, "MANUFACTURER'S AUTHORIZATION FORM (MAF)")
    c.setFont("Helvetica", 8)
    c.setFillColor(colors.black)
    c.drawCentredString(width / 2, curr_y - 4.5 * mm, "(To be submitted on Original Equipment Manufacturer Letterhead)")
    
    # Recipient
    curr_y -= 14 * mm
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin, curr_y, "To,")
    c.setFont("Helvetica", 8)
    c.drawString(margin, curr_y - 4 * mm, "Chennai Petroleum Corporation Limited (CPCL)")
    c.drawString(margin, curr_y - 8 * mm, "Ref: Tender No. GEM/2026/CPCL/00871")
    c.drawString(margin, curr_y - 12 * mm, "Subject: Manufacturer Authorization for GeM Bid Participation")
    
    # Letter Body
    curr_y -= 18 * mm
    style_maf = ParagraphStyle('MafText', fontName='Helvetica', fontSize=8, leading=11, textColor=colors.black)
    
    maf_paragraphs = [
        "Dear Sir / Madam,",
        f"We, <b>{oem_name}</b>, who are established and reputable manufacturers of industrial packaging and high-pressure alloy piping systems, having our manufacturing facilities at Unit 1: Butibori Industrial Estate, Nagpur | Unit 2: Tarapur MIDC, Palghar, Maharashtra,",
        f"do hereby authorize M/s <b>{b['name']}</b> (Bidder ID: {b['bidder_id']}), located at {b.get('door_no','Plot 14')}, {b['city']}, {b['state']} - {b['pincode']}, to submit a bid against your Tender Ref: GEM/2026/CPCL/00871.",
        "We hereby confirm that:",
        f"1. M/s {b['name']} is our Authorized Primary Channel Partner for GeM Procurement.",
        f"2. We guarantee the supply of genuine OEM products conforming strictly to Indian Standard {b.get('bis_standard', 'IS 15392 : 2003')}.",
        "3. We extend our full warranty and comprehensive technical support as per the Tender terms for a period of 24 months.",
        "4. This authorization is valid up to 31st December 2026 or completion of contract, whichever is later."
    ]
    
    for para_text in maf_paragraphs:
        p = Paragraph(para_text, style_maf)
        pw, ph = p.wrapOn(c, content_w, 60 * mm)
        p.drawOn(c, margin, curr_y - ph)
        curr_y -= ph + 2.5 * mm
        
    curr_y -= 6 * mm
    
    # Signatures: OEM Signatory on right, Bidder acceptance on left
    c.setFont("Helvetica-Bold", 8)
    c.drawString(margin, curr_y, "Accepted by Bidder:")
    c.setFont("Helvetica", 7.5)
    c.drawString(margin, curr_y - 4.5 * mm, f"For M/s {b['name']}")
    c.drawString(margin, curr_y - 8.5 * mm, f"{b['signatory_name']} ({b['signatory_title']})")
    
    oem_sig_x = width - margin - 75 * mm
    c.setFont("Helvetica-Bold", 8)
    c.drawString(oem_sig_x, curr_y, "For Bharat Heavy Engineering Corp:")
    c.setFont("Helvetica", 7.5)
    c.drawString(oem_sig_x, curr_y - 4.5 * mm, "Dr. Sanjeev Khurana")
    c.drawString(oem_sig_x, curr_y - 8.5 * mm, "Vice President - Industrial Tenders & Alliances")
    c.drawString(oem_sig_x, curr_y - 12.5 * mm, "Email: alliances@bhec-india.com")
    
    # Official OEM Stamp
    draw_stamp(c, oem_sig_x + 35 * mm, curr_y - 30 * mm, text1="OEM AUTHORIZED PARTNER", text2="BHEC-MAF-2026-0982", color_hex="#0D47A1", angle=-5)
    
    c.showPage()
    c.save()
