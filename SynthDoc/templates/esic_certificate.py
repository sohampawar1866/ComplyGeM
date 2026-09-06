"""
Employees' State Insurance Corporation (ESIC) TIC Generator
-----------------------------------------------------------
Generates high-fidelity Temporary Identity Certificate matching the official
ESIC layout shown in the hackathon reference photo.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_esic_logo, draw_stamp

def generate_esic_certificate(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 15 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # Header Section
    top_y = height - 20 * mm
    draw_esic_logo(c, margin + 16 * mm, top_y + 1 * mm, size=48)
    
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(width / 2, top_y + 4 * mm, "EMPLOYEES STATE INSURANCE CORPORATION")
    c.setFont("Helvetica-Bold", 10.5)
    c.drawCentredString(width / 2, top_y - 2 * mm, "TEMPORARY IDENTITY CERTIFICATE")
    
    # Subhead particulars
    curr_y = top_y - 12 * mm
    c.setFont("Helvetica-Bold", 8)
    ip_name = b.get("esic_ip_name", b["signatory_name"])
    ip_no = b.get("esic_ip_number", "5209363347")
    reg_date = b.get("esic_reg_date", b["incorporation_date"])
    
    c.drawCentredString(width / 2, curr_y, f"Insured Person : {ip_name}")
    curr_y -= 4 * mm
    c.drawCentredString(width / 2, curr_y, f"Insurance No : {ip_no}")
    curr_y -= 4 * mm
    c.drawCentredString(width / 2, curr_y, f"Date of Registration : {reg_date}")
    
    curr_y -= 5 * mm
    c.setFont("Helvetica-Bold", 9)
    c.drawCentredString(width / 2, curr_y, "YOUR REGISTRATION DETAILS")
    
    # Styles for tables
    style_esic_lbl = ParagraphStyle('EsicLbl', fontName='Helvetica-Bold', fontSize=6.5, leading=7.8, textColor=colors.black)
    style_esic_val = ParagraphStyle('EsicVal', fontName='Helvetica', fontSize=6.2, leading=7.5, textColor=colors.black)
    style_esic_th = ParagraphStyle('EsicTH', fontName='Helvetica-Bold', fontSize=6.8, leading=8, textColor=colors.black)
    
    # Table 1: Personal Details Grid
    curr_y -= 4 * mm
    dispensary = b.get("esic_dispensary", f"ESIC Model Hospital, {b['city']}")
    
    t1_data = [
        [
            Paragraph("Employee Name :", style_esic_lbl),
            Paragraph(ip_name, style_esic_val),
            Paragraph("Type of Disability :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ],
        [
            Paragraph("Name of Father / Husband :", style_esic_lbl),
            Paragraph(str(b.get("father_name", "N.Venkateswara Rao")), style_esic_val),
            Paragraph("Date of Birth :", style_esic_lbl),
            Paragraph(str(b.get("dob", "28/01/1989")), style_esic_val)
        ],
        [
            Paragraph("Marital Status :", style_esic_lbl),
            Paragraph(str(b.get("marital_status", "Married")), style_esic_val),
            Paragraph("Gender :", style_esic_lbl),
            Paragraph(str(b.get("gender", "M")), style_esic_val)
        ],
        [
            Paragraph("Present Address :", style_esic_lbl),
            Paragraph(f"{b.get('door_no', 'Plot 14')}, {b['city']}, {b['state']} {b['pincode']}", style_esic_val),
            Paragraph("Permanent Address :", style_esic_lbl),
            Paragraph(f"{b.get('door_no', 'Plot 14')}, {b['city']}, {b['state']} {b['pincode']}", style_esic_val)
        ],
        [
            Paragraph("Dispensary / IMP :", style_esic_lbl),
            Paragraph(dispensary, style_esic_val),
            Paragraph("", style_esic_lbl),
            Paragraph("", style_esic_val)
        ]
    ]
    
    t1_cols = [34 * mm, 56 * mm, 34 * mm, 56 * mm]
    tbl1 = Table(t1_data, colWidths=t1_cols)
    tbl1.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 1.8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 1.8),
        ('LEFTPADDING', (0,0), (-1,-1), 2.5),
        ('RIGHTPADDING', (0,0), (-1,-1), 2.5),
        ('SPAN', (1,4), (3,4)),
    ]))
    t1_w, t1_h = tbl1.wrapOn(c, content_w, 80 * mm)
    tbl1.drawOn(c, margin, curr_y - t1_h)
    curr_y -= t1_h + 3 * mm
    
    # Table 2: Current & Previous Employer Details
    t2_data = [
        [
            Paragraph("<b>Current Employer Details</b>", style_esic_th),
            "",
            Paragraph("<b>Previous Employer Details</b>", style_esic_th),
            ""
        ],
        [
            Paragraph("Employer's Code No. :", style_esic_lbl),
            Paragraph(str(b.get("esic_employer_code", "52000170240000911")), style_esic_val),
            Paragraph("Employer's Code No. :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ],
        [
            Paragraph("Sub Unit's Code No. :", style_esic_lbl),
            Paragraph("None", style_esic_val),
            Paragraph("Sub Unit's Code No. :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ],
        [
            Paragraph("Date of Appointment :", style_esic_lbl),
            Paragraph(str(b["incorporation_date"]), style_esic_val),
            Paragraph("Previous Insurance No. :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ],
        [
            Paragraph("Name of Employer :", style_esic_lbl),
            Paragraph(str(b["name"]), style_esic_val),
            Paragraph("Name of Employer :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ],
        [
            Paragraph("Address of Employer :", style_esic_lbl),
            Paragraph(f"{b['city']}, {b['state']} {b['pincode']}", style_esic_val),
            Paragraph("Address of Employer :", style_esic_lbl),
            Paragraph("None", style_esic_val)
        ]
    ]
    
    tbl2 = Table(t2_data, colWidths=t1_cols)
    tbl2.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#EEEEEE")),
        ('SPAN', (0,0), (1,0)),
        ('SPAN', (2,0), (3,0)),
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 1.8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 1.8),
        ('LEFTPADDING', (0,0), (-1,-1), 2.5),
        ('RIGHTPADDING', (0,0), (-1,-1), 2.5),
    ]))
    t2_w, t2_h = tbl2.wrapOn(c, content_w, 80 * mm)
    tbl2.drawOn(c, margin, curr_y - t2_h)
    curr_y -= t2_h + 3 * mm
    
    # Table 3: Family Details
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin, curr_y, "Family Details:")
    curr_y -= 3.5 * mm
    
    t3_data = [
        [
            Paragraph("<b>Name</b>", style_esic_th),
            Paragraph("<b>Relationship with the Employee</b>", style_esic_th),
            Paragraph("<b>Date of Birth</b>", style_esic_th),
            Paragraph("<b>Whether Residing with IP</b>", style_esic_th),
            Paragraph("<b>State</b>", style_esic_th)
        ],
        [
            Paragraph(str(b.get("father_name", "N.Venkateswara Rao")), style_esic_val),
            Paragraph("Dependent Father", style_esic_val),
            Paragraph("01/05/1958", style_esic_val),
            Paragraph("Yes", style_esic_val),
            Paragraph(str(b["state"]), style_esic_val)
        ]
    ]
    t3_cols = [42 * mm, 44 * mm, 24 * mm, 40 * mm, 30 * mm]
    tbl3 = Table(t3_data, colWidths=t3_cols)
    tbl3.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 2.5),
        ('RIGHTPADDING', (0,0), (-1,-1), 2.5),
    ]))
    t3_w, t3_h = tbl3.wrapOn(c, content_w, 50 * mm)
    tbl3.drawOn(c, margin, curr_y - t3_h)
    curr_y -= t3_h + 3 * mm
    
    # Table 4: Nominee Details
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(margin, curr_y, "Nominee Details:")
    curr_y -= 3.5 * mm
    
    t4_data = [
        [
            Paragraph("<b>Name of Nominee</b>", style_esic_th),
            Paragraph("<b>Relationship with IP</b>", style_esic_th),
            Paragraph("<b>Percentage</b>", style_esic_th),
            Paragraph("<b>Address of Nominee</b>", style_esic_th)
        ],
        [
            Paragraph(str(b.get("father_name", "N.Venkateswara Rao")), style_esic_val),
            Paragraph("Dependent Father", style_esic_val),
            Paragraph("100", style_esic_val),
            Paragraph(f"{b['city']}, {b['state']}", style_esic_val)
        ]
    ]
    t4_cols = [42 * mm, 44 * mm, 24 * mm, 70 * mm]
    tbl4 = Table(t4_data, colWidths=t4_cols)
    tbl4.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.black),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 2.5),
        ('RIGHTPADDING', (0,0), (-1,-1), 2.5),
    ]))
    t4_w, t4_h = tbl4.wrapOn(c, content_w, 50 * mm)
    tbl4.drawOn(c, margin, curr_y - t4_h)
    curr_y -= t4_h + 3 * mm
    
    # Notices & Verification instructions
    c.setFont("Helvetica-Bold", 7)
    c.drawString(margin, curr_y, "Please Verify the Above Particulars.")
    curr_y -= 3.5 * mm
    c.drawString(margin, curr_y, "Please Notify Your Employer or in the Branch Office Address Below Incase of Any Information Found Incorrect.")
    curr_y -= 3.5 * mm
    c.setFont("Helvetica-Oblique", 6)
    c.drawString(margin, curr_y, "To get permanent ID card, employee is requested to visit the nearest ESIC branch office to get biometric & photo captured.")
    
    curr_y -= 6 * mm
    
    # Two Boxes: Signature & Photo (matching photo layout)
    box1_w = 55 * mm
    box1_h = 24 * mm
    box2_w = 105 * mm
    box2_h = 24 * mm
    
    c.setFont("Helvetica-Bold", 6.5)
    c.drawString(margin, curr_y, "Signature / LTI of Registered Employee / IP :")
    c.rect(margin, curr_y - box1_h - 1 * mm, box1_w, box1_h, fill=0, stroke=1)
    
    c.drawString(margin + 62 * mm, curr_y, "Affix Your Family Photograph Here (Attested and Stamped by Employer / ESIC Official)")
    c.rect(margin + 62 * mm, curr_y - box2_h - 1 * mm, box2_w, box2_h, fill=0, stroke=1)
    
    curr_y -= box1_h + 5 * mm
    c.setFont("Helvetica-Bold", 7)
    c.drawString(margin, curr_y, f"Mobile Number :  {b.get('mobile', '9822014589')}")
    
    # Notes & Signature
    curr_y -= 5 * mm
    c.setFont("Helvetica-Bold", 6.5)
    c.drawString(margin, curr_y, "NOTE:")
    curr_y -= 3.5 * mm
    c.setFont("Helvetica", 6)
    c.drawString(margin, curr_y, "1. Please Keep this Printout for Future Reference and Bring this Along with Your Photo ID Card for All Your Claim Benefits.")
    curr_y -= 3 * mm
    c.drawString(margin, curr_y, "2. This Copy Should be Retained with You until the Biometric Card is Dispatched.")
    curr_y -= 3 * mm
    c.drawString(margin, curr_y, "3. Employer to please affix employee and family photo here and attest with official stamp.")
    
    # Official Signature line on bottom right
    c.setFont("Helvetica-Bold", 7.5)
    c.drawRightString(width - margin, curr_y - 2 * mm, "Signature / Stamp of ESIC Officer / Employer")
    
    # Stamp
    if b.get("esic_registered", True):
        draw_stamp(c, width - margin - 35 * mm, curr_y - 12 * mm, text1="ESIC BRANCH OFFICE", text2="RECORD REGISTERED", color_hex="#1B5E20", angle=8)
    else:
        draw_stamp(c, width - margin - 35 * mm, curr_y - 12 * mm, text1="FLAGGED: NOT REGISTERED", text2="UNCOVERED ESTABLISHMENT", color_hex="#C62828", angle=-8)
        
    c.showPage()
    c.save()
