"""
EPFO Form 19 / UAN Scheme Generator
-----------------------------------
Generates high-fidelity Employees' Provident Fund Scheme Form-19 (UAN)
matching the official EPFO document layout shown in the hackathon reference photo.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from templates.helpers import draw_watermark, draw_stamp, draw_epfo_logo

def generate_epfo_form(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 18 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # Top Header
    top_y = height - 20 * mm
    
    # Authentic EPFO Official Logo on left
    draw_epfo_logo(c, margin + 12 * mm, top_y, size=18 * mm)
    
    # Web link right
    c.setFont("Helvetica-Bold", 8)
    c.drawRightString(width - margin, top_y + 4 * mm, "www.epfindia.gov.in")
    
    # Center Heading
    c.setFont("Helvetica-Bold", 12)
    c.drawCentredString(width / 2, top_y + 2 * mm, "Employees' Provident Fund Scheme, 1952")
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(width / 2, top_y - 4 * mm, "Form - 19 (UAN)")
    
    # Subtitle note
    c.setFont("Helvetica", 6.8)
    c.drawCentredString(width / 2, top_y - 9 * mm, "(Applicable in cases where employee's complete details in Form 11(New), Aadhaar Number and")
    c.drawCentredString(width / 2, top_y - 12.5 * mm, "Bank Accounts details are available on UAN Portal and UAN has been activated)")
    
    # Mobile Number boxes
    curr_y = top_y - 20 * mm
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin + 60 * mm, curr_y + 1 * mm, "Mobile Number")
    
    mob = str(b.get("mobile", "9822014589"))
    mob_box_x = margin + 85 * mm
    c.setLineWidth(0.6)
    for i in range(10):
        c.rect(mob_box_x + i * 5 * mm, curr_y, 4.5 * mm, 5 * mm, fill=0, stroke=1)
        if i < len(mob):
            c.setFont("Helvetica", 8)
            c.drawCentredString(mob_box_x + i * 5 * mm + 2.25 * mm, curr_y + 1.2 * mm, mob[i])
            
    # Main Form Grid Table
    curr_y -= 6 * mm
    tbl_top = curr_y
    c.rect(margin, tbl_top - 170 * mm, content_w, 170 * mm, fill=0, stroke=1)
    
    # Vertical Dividers: Col 1 (SNo), Col 2 (Field Label), Col 3 (Value / Content)
    c.line(margin + 12 * mm, tbl_top - 170 * mm, margin + 12 * mm, tbl_top)
    c.line(margin + 90 * mm, tbl_top - 170 * mm, margin + 90 * mm, tbl_top)
    
    # Row 1: Universal Account Number (UAN)
    r1_h = 10 * mm
    c.line(margin, tbl_top - r1_h, width - margin, tbl_top - r1_h)
    c.setFont("Helvetica", 8)
    c.drawString(margin + 4 * mm, tbl_top - 6 * mm, "1.")
    c.setFont("Helvetica", 8)
    c.drawString(margin + 15 * mm, tbl_top - 6 * mm, "Universal Account Number (UAN)")
    
    uan_str = str(b.get("epfo_uan", "100982341209"))
    uan_box_x = margin + 92 * mm
    for i in range(12):
        c.rect(uan_box_x + i * 5.8 * mm, tbl_top - 8 * mm, 5.2 * mm, 6 * mm, fill=0, stroke=1)
        if i < len(uan_str) and b.get("epfo_registered", True):
            c.setFont("Helvetica", 8.5)
            c.drawCentredString(uan_box_x + i * 5.8 * mm + 2.6 * mm, tbl_top - 6.8 * mm, uan_str[i])
            
    # Row 2: Name
    r2_y = tbl_top - r1_h
    r2_h = 9 * mm
    c.line(margin, r2_y - r2_h, width - margin, r2_y - r2_h)
    c.drawString(margin + 4 * mm, r2_y - 6 * mm, "2.")
    c.drawString(margin + 15 * mm, r2_y - 6 * mm, "Name (In capital letters)")
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 94 * mm, r2_y - 6 * mm, b["signatory_name"].upper())
    
    # Row 3: Date of Leaving
    r3_y = r2_y - r2_h
    r3_h = 9 * mm
    c.line(margin, r3_y - r3_h, width - margin, r3_y - r3_h)
    c.setFont("Helvetica", 8)
    c.drawString(margin + 4 * mm, r3_y - 6 * mm, "3.")
    c.drawString(margin + 15 * mm, r3_y - 6 * mm, "Date of Leaving")
    c.drawString(margin + 94 * mm, r3_y - 6 * mm, "N/A (Active Employment / Director)")
    
    # Row 4: Reason of Leaving Service
    r4_y = r3_y - r3_h
    r4_h = 48 * mm
    c.line(margin, r4_y - r4_h, width - margin, r4_y - r4_h)
    c.drawString(margin + 4 * mm, r4_y - 8 * mm, "4.")
    c.drawString(margin + 15 * mm, r4_y - 8 * mm, "Reason of Leaving Service")
    c.setFont("Helvetica-Oblique", 7)
    c.drawString(margin + 15 * mm, r4_y - 13 * mm, "(Tick the appropriate for TDS purposes)")
    
    c.setFont("Helvetica", 7)
    reasons = [
        "(a) Superannuation",
        "(b) Cessation",
        "(c) Resignation",
        "(d) Disablement",
        "(e) Termination",
        "     a.  Ill health",
        "     b.  Contraction / Discontinuation of employer's business",
        "     c.  Causes beyond the control of employee",
        "     d.  Personal reasons",
        "(f)  Marriage",
        "(g) Permanent settlement abroad"
    ]
    sub_y = r4_y - 6 * mm
    for rs in reasons:
        c.drawString(margin + 94 * mm, sub_y, rs)
        sub_y -= 3.7 * mm
        
    # Row 5: PAN & Form 15G
    r5_y = r4_y - r4_h
    r5_h = 38 * mm
    c.line(margin, r5_y - r5_h, width - margin, r5_y - r5_h)
    c.setFont("Helvetica", 8)
    c.drawString(margin + 4 * mm, r5_y - 8 * mm, "5.")
    c.drawString(margin + 15 * mm, r5_y - 8 * mm, "*Permanent Account Number (PAN)")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 94 * mm, r5_y - 8 * mm, b["pan"])
    
    c.setFont("Helvetica", 7.5)
    c.drawString(margin + 15 * mm, r5_y - 16 * mm, "Whether submitting Form 15G/15H, if")
    c.drawString(margin + 15 * mm, r5_y - 20 * mm, "applicable (YES/NO)")
    c.drawString(margin + 94 * mm, r5_y - 18 * mm, "NO")
    
    c.setFont("Helvetica-Oblique", 6.8)
    c.drawString(margin + 15 * mm, r5_y - 27 * mm, "Please enclosed two copies of Form")
    c.drawString(margin + 15 * mm, r5_y - 30.5 * mm, "No. 15G/15H, if applicable")
    c.drawString(margin + 15 * mm, r5_y - 35 * mm, "*Only in case of service less than 5 years")
    
    # Row 6: Full postal address
    r6_y = r5_y - r5_h
    r6_h = 56 * mm
    c.setFont("Helvetica", 8)
    c.drawString(margin + 4 * mm, r6_y - 8 * mm, "6.")
    c.drawString(margin + 15 * mm, r6_y - 8 * mm, "Full postal address")
    
    from reportlab.platypus import Paragraph
    from reportlab.lib.styles import ParagraphStyle
    style_epfo_name = ParagraphStyle('EpfoName', fontName='Helvetica-Bold', fontSize=8, leading=10, textColor=colors.black)
    style_epfo_addr = ParagraphStyle('EpfoAddr', fontName='Helvetica', fontSize=7.8, leading=10, textColor=colors.black)
    
    addr_col_w = content_w - 94 * mm - 2 * mm
    p_name = Paragraph(f"M/s {b['name']}", style_epfo_name)
    nw, nh = p_name.wrapOn(c, addr_col_w, 20 * mm)
    p_name.drawOn(c, margin + 94 * mm, r6_y - 4 * mm - nh)
    
    full_addr_text = f"{b.get('door_no', 'Plot 14')}, {b.get('premises', 'Industrial Area')}, {b['city']}, District {b['district']}, {b['state']}<br/>Pincode: {b['pincode']}"
    p_addr = Paragraph(full_addr_text, style_epfo_addr)
    aw, ah = p_addr.wrapOn(c, addr_col_w, 35 * mm)
    p_addr.drawOn(c, margin + 94 * mm, r6_y - 6 * mm - nh - ah)
    
    # Footer Notes under table
    c.setFont("Helvetica", 6.5)
    c.drawString(margin, tbl_top - 175 * mm, "* I certify that I have gone through the data seeded in UAN Portal and found all data including Form")
    c.drawString(margin + 2 * mm, tbl_top - 178.5 * mm, "No. 11(New), bank account details and Aadhaar number.")
    c.drawString(margin, tbl_top - 183 * mm, "* Please make payment in the bank account mentioned in the UAN portal. A cancelled cheque")
    c.drawString(margin + 2 * mm, tbl_top - 186.5 * mm, "(containing member's name, bank account number and IFS Code) is attached herewith.")
    
    # Member Signature
    c.setFont("Helvetica-Bold", 8.5)
    c.drawRightString(width - margin, tbl_top - 200 * mm, "Signature of the Member")
    
    # Stamp placed clearly below footnotes
    if b.get("epfo_registered", True):
        draw_stamp(c, margin + 40 * mm, tbl_top - 204 * mm, text1="EPFO ESTABLISHMENT OK", text2=f"CODE: {b.get('epfo_code', 'MH/NGP/0098234')}", color_hex="#1B5E20", angle=4)
    else:
        draw_stamp(c, margin + 40 * mm, tbl_top - 204 * mm, text1="UNREGISTERED ESTABLISHMENT", text2="NO ACTIVE EPFO CODE", color_hex="#C62828", angle=-5)
        
    c.showPage()
    c.save()
