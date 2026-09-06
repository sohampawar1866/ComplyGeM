"""
Udyam Registration Certificate Generator
----------------------------------------
Generates high-fidelity 2-page Udyam Registration Certificate matching the
official Ministry of Micro, Small and Medium Enterprises layout.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_qr_code, draw_national_emblem, draw_msme_logo

def generate_udyam_certificate(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 15 * mm
    content_w = width - 2 * margin
    
    # -----------------------------------------------------------------------
    # PAGE 1
    # -----------------------------------------------------------------------
    draw_watermark(c, width, height)
    
    # Top action bar buttons (Print, Print with Annexure, Home)
    btn_y = height - 12 * mm
    c.setFont("Helvetica-Bold", 7.5)
    
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.rect(margin + 90 * mm, btn_y, 14 * mm, 5 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.drawCentredString(margin + 97 * mm, btn_y + 1.6 * mm, "Print")
    
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.rect(margin + 107 * mm, btn_y, 28 * mm, 5 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.drawCentredString(margin + 121 * mm, btn_y + 1.6 * mm, "Print with Annexure")
    
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.rect(margin + 138 * mm, btn_y, 14 * mm, 5 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.drawCentredString(margin + 145 * mm, btn_y + 1.6 * mm, "Home")
    
    # Header Section with authentic Ashoka Lion Emblem and MSME Logo
    header_y = height - 26 * mm
    draw_national_emblem(c, margin + 18 * mm, header_y - 10 * mm, size=54)
    
    # Center Gov info using MuktaBold for zero-tofu rendering
    c.setFillColor(colors.black)
    c.setFont("MuktaBold", 11.5)
    c.drawCentredString(width / 2, header_y + 6 * mm, "भारत सरकार")
    c.setFont("MuktaBold", 11)
    c.drawCentredString(width / 2, header_y + 1.5 * mm, "Government of India")
    c.setFont("MuktaBold", 10)
    c.drawCentredString(width / 2, header_y - 3 * mm, "सूक्ष्म, लघु एवं मध्यम उद्यम मंत्रालय")
    c.setFont("MuktaBold", 9)
    c.drawCentredString(width / 2, header_y - 7.5 * mm, "Ministry of Micro, Small and Medium Enterprises")
    
    # Right MSME Official Logo (balanced with National Emblem)
    draw_msme_logo(c, width - margin - 18 * mm, header_y - 0.5 * mm, size=21 * mm)
    
    # Main Certificate Title
    title_y = header_y - 17 * mm
    c.setFont("Helvetica-Bold", 13)
    c.setFillColor(colors.HexColor("#111111"))
    c.drawCentredString(width / 2, title_y, "UDYAM REGISTRATION CERTIFICATE")
    c.setLineWidth(0.8)
    c.line(margin, title_y - 3 * mm, width - margin, title_y - 3 * mm)
    
    # Table of Fields
    curr_y = title_y - 10 * mm
    c.setFont("Helvetica-Bold", 8.5)
    c.setFillColor(colors.black)
    
    # Row 1: Udyam Reg No
    c.drawString(margin + 2 * mm, curr_y, "UDYAM REGISTRATION NUMBER")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, curr_y, b["udyam_no"])
    curr_y -= 8 * mm
    
    # Row 2: Name of Enterprise
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "NAME OF ENTERPRISE")
    enterprise_name = b.get("udyam_signatory_name", b["name"]) if "Claud Fernandez" in b.get("udyam_signatory_name", "") else b["name"]
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, curr_y, enterprise_name.upper())
    curr_y -= 8 * mm
    
    # Row 3: Type of Enterprise Table
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "TYPE OF ENTERPRISE *")
    
    # Sub-table
    sub_x = margin + 50 * mm
    sub_w = content_w - 50 * mm
    c.setStrokeColor(colors.HexColor("#444444"))
    c.setLineWidth(0.6)
    
    # Table Header
    c.setFillColor(colors.HexColor("#F5F5F5"))
    c.rect(sub_x, curr_y - 4 * mm, sub_w, 6 * mm, fill=1, stroke=1)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(sub_x + 3 * mm, curr_y - 1.5 * mm, "SNo.")
    c.drawString(sub_x + 18 * mm, curr_y - 1.5 * mm, "Classification Year")
    c.drawString(sub_x + 55 * mm, curr_y - 1.5 * mm, "Enterprise Type")
    c.drawString(sub_x + 88 * mm, curr_y - 1.5 * mm, "Classification Date")
    
    # Table Row
    c.setFillColor(colors.white)
    c.rect(sub_x, curr_y - 10 * mm, sub_w, 6 * mm, fill=0, stroke=1)
    c.setFillColor(colors.black)
    c.setFont("Helvetica", 8)
    c.drawString(sub_x + 5 * mm, curr_y - 7.5 * mm, "1")
    c.drawString(sub_x + 22 * mm, curr_y - 7.5 * mm, b.get("classification_year", "2025-26"))
    c.drawString(sub_x + 60 * mm, curr_y - 7.5 * mm, b["udyam_type"])
    c.drawString(sub_x + 92 * mm, curr_y - 7.5 * mm, b["udyam_reg_date"])
    
    # Dividers
    c.line(sub_x + 14 * mm, curr_y - 10 * mm, sub_x + 14 * mm, curr_y + 2 * mm)
    c.line(sub_x + 50 * mm, curr_y - 10 * mm, sub_x + 50 * mm, curr_y + 2 * mm)
    c.line(sub_x + 84 * mm, curr_y - 10 * mm, sub_x + 84 * mm, curr_y + 2 * mm)
    
    curr_y -= 17 * mm
    
    # Row 4: Major Activity Banner (Green banner matching official document)
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y + 3 * mm, "MAJOR ACTIVITY")
    c.setFillColor(colors.HexColor("#006400"))
    c.rect(margin + 45 * mm, curr_y, content_w - 45 * mm, 8 * mm, fill=1, stroke=0)
    c.setFillColor(colors.white)
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(margin + 45 * mm + (content_w - 45 * mm) / 2, curr_y + 2.5 * mm, b["activity"].upper())
    curr_y -= 11 * mm
    
    # Row 5: Social Category
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "SOCIAL CATEGORY OF")
    c.drawString(margin + 2 * mm, curr_y - 3.5 * mm, "ENTREPRENEUR")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, curr_y - 1.5 * mm, b.get("social_category", "GENERAL").upper())
    curr_y -= 10 * mm
    
    # Row 6: Name of Unit(s) Table
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "NAME OF UNIT(S)")
    
    unit_x = margin + 45 * mm
    unit_w = content_w - 45 * mm
    c.setFillColor(colors.HexColor("#F5F5F5"))
    c.rect(unit_x, curr_y - 3 * mm, unit_w, 5.5 * mm, fill=1, stroke=1)
    c.setFillColor(colors.black)
    c.setFont("Helvetica-Bold", 7.5)
    c.drawString(unit_x + 3 * mm, curr_y - 1 * mm, "S.No.")
    c.drawString(unit_x + 20 * mm, curr_y - 1 * mm, "Name of Unit(s)")
    
    c.rect(unit_x, curr_y - 8.5 * mm, unit_w, 5.5 * mm, fill=0, stroke=1)
    c.setFont("Helvetica", 8)
    c.drawString(unit_x + 5 * mm, curr_y - 6.5 * mm, "1")
    c.drawString(unit_x + 20 * mm, curr_y - 6.5 * mm, b.get("trade_name", b["name"]))
    c.line(unit_x + 14 * mm, curr_y - 8.5 * mm, unit_x + 14 * mm, curr_y + 2.5 * mm)
    
    curr_y -= 14 * mm
    
    # Row 7: Official Address of Enterprise Table
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "OFFICIAL ADDRESS OF")
    c.drawString(margin + 2 * mm, curr_y - 3.5 * mm, "ENTERPRISE")
    
    addr_x = margin + 45 * mm
    addr_w = content_w - 45 * mm
    
    style_lbl = ParagraphStyle('AddrLbl', fontName='Helvetica-Bold', fontSize=6.8, leading=8, textColor=colors.black)
    style_val = ParagraphStyle('AddrVal', fontName='Helvetica', fontSize=6.8, leading=8, textColor=colors.black)
    
    addr_data = [
        [
            Paragraph("Flat/Door/Block No.", style_lbl),
            Paragraph(str(b.get("door_no", "Plot 14")), style_val),
            Paragraph("Name of Premises/ Building", style_lbl),
            Paragraph(str(b.get("premises", "MIDC Industrial Area")), style_val)
        ],
        [
            Paragraph("Village/Town", style_lbl),
            Paragraph(str(b.get("village_town", "Industrial Area")), style_val),
            Paragraph("Block", style_lbl),
            Paragraph(str(b.get("block", "-")), style_val)
        ],
        [
            Paragraph("Road/Street/Lane", style_lbl),
            Paragraph(str(b.get("road", "-")), style_val),
            Paragraph("City", style_lbl),
            Paragraph(str(b["city"]), style_val)
        ],
        [
            Paragraph("State", style_lbl),
            Paragraph(str(b["state"]), style_val),
            Paragraph("District", style_lbl),
            Paragraph(f"{b['district']}, Pin {b['pincode']}", style_val)
        ]
    ]
    col_widths = [30 * mm, 36 * mm, 34 * mm, 35 * mm]
    addr_tbl = Table(addr_data, colWidths=col_widths)
    addr_tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.6, colors.HexColor("#444444")),
        ('INNERGRID', (0,0), (-1,-1), 0.6, colors.HexColor("#444444")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 1.8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 1.8),
        ('LEFTPADDING', (0,0), (-1,-1), 2.5),
        ('RIGHTPADDING', (0,0), (-1,-1), 2.5),
    ]))
    tw, th = addr_tbl.wrapOn(c, addr_w, 60 * mm)
    addr_tbl.drawOn(c, addr_x, curr_y - th + 2.5 * mm)
    curr_y -= th + 5 * mm
    
    # Row 8: Dates
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "DATE OF INCORPORATION /")
    c.drawString(margin + 2 * mm, curr_y - 3.5 * mm, "REGISTRATION OF ENTERPRISE")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, curr_y - 1.5 * mm, b["incorporation_date"])
    curr_y -= 9 * mm
    
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, curr_y, "DATE OF COMMENCEMENT OF")
    c.drawString(margin + 2 * mm, curr_y - 3.5 * mm, "PRODUCTION/BUSINESS")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, curr_y - 1.5 * mm, b["commencement_date"])
    
    c.showPage()
    
    # -----------------------------------------------------------------------
    # PAGE 2: NIC Codes, QR Code & Champions Banner
    # -----------------------------------------------------------------------
    draw_watermark(c, width, height)
    
    p2_y = height - 25 * mm
    c.setFont("Helvetica-Bold", 9.5)
    c.drawString(margin + 2 * mm, p2_y, "NATIONAL INDUSTRY")
    c.drawString(margin + 2 * mm, p2_y - 4 * mm, "CLASSIFICATION CODE(S)")
    
    # NIC Table
    nic_x = margin + 45 * mm
    nic_w = content_w - 45 * mm
    
    style_nic_h = ParagraphStyle('NicH', fontName='Helvetica-Bold', fontSize=6.8, leading=8.2, textColor=colors.black)
    style_nic_c = ParagraphStyle('NicC', fontName='Helvetica', fontSize=6.2, leading=7.5, textColor=colors.black)
    
    nic_rows = [
        ("1", b.get("nic_2_digit", "25 - Fabricated metal"), b.get("nic_4_digit", "2599 - Other fabricated metal"), b.get("nic_5_digit", "25999 - Other metal products n.e.c"), b["activity"]),
        ("2", "62 - Computer programming", "6201 - Software activities", "62011 - Writing/testing programs", "Services"),
        ("3", "62 - Computer programming", "6202 - IT Consultancy", "62020 - Computer consultancy", "Services")
    ]
    
    nic_table_data = [
        [
            Paragraph("<b>SNo.</b>", style_nic_h),
            Paragraph("<b>NIC 2 Digit</b>", style_nic_h),
            Paragraph("<b>NIC 4 Digit</b>", style_nic_h),
            Paragraph("<b>NIC 5 Digit</b>", style_nic_h),
            Paragraph("<b>Activity</b>", style_nic_h)
        ]
    ]
    for row in nic_rows:
        nic_table_data.append([
            Paragraph(str(row[0]), style_nic_c),
            Paragraph(str(row[1]), style_nic_c),
            Paragraph(str(row[2]), style_nic_c),
            Paragraph(str(row[3]), style_nic_c),
            Paragraph(str(row[4]), style_nic_c)
        ])
    nic_cols = [10 * mm, 32 * mm, 36 * mm, 40 * mm, 17 * mm]
    nic_tbl = Table(nic_table_data, colWidths=nic_cols)
    nic_tbl.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#F5F5F5")),
        ('BOX', (0,0), (-1,-1), 0.6, colors.HexColor("#444444")),
        ('INNERGRID', (0,0), (-1,-1), 0.6, colors.HexColor("#444444")),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('TOPPADDING', (0,0), (-1,-1), 2),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2),
        ('LEFTPADDING', (0,0), (-1,-1), 2),
        ('RIGHTPADDING', (0,0), (-1,-1), 2),
    ]))
    nw, nh = nic_tbl.wrapOn(c, nic_w, 120 * mm)
    nic_tbl.drawOn(c, nic_x, p2_y - nh + 2 * mm)
    p2_y -= nh + 6 * mm
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin + 2 * mm, p2_y, "DATE OF UDYAM REGISTRATION")
    c.setFont("Helvetica-Bold", 9)
    c.drawString(margin + 80 * mm, p2_y, b["udyam_reg_date"])
    p2_y -= 8 * mm
    
    # Statutory note
    c.setFont("Helvetica", 6.5)
    c.drawString(margin, p2_y, "* In case of graduation (upward/reverse) of status of an enterprise, the benefit of the Government Schemes will be availed as per provisions")
    c.drawString(margin + 2 * mm, p2_y - 3 * mm, "of Notification No. S.O. 2119(E) dated 26.06.2020 issued by the M/o MSME.")
    p2_y -= 7 * mm
    
    # Disclaimer
    c.setFont("Helvetica-Oblique", 6.5)
    c.setFillColor(colors.HexColor("#555555"))
    c.drawString(margin, p2_y, f"Disclaimer: This is computer generated statement, no signature required. Printed from https://udyamregistration.gov.in & Date of printing:- {b['udyam_reg_date']}")
    p2_y -= 8 * mm
    
    # Contact Assistance
    c.setFont("Helvetica-Bold", 8)
    c.setFillColor(colors.black)
    c.drawString(margin, p2_y, "For any assistance, you may contact:")
    p2_y -= 5 * mm
    c.setFont("Helvetica", 7.5)
    c.drawString(margin + 5 * mm, p2_y, f"1. District Industries Centre: {b['district']} ( {b['state']} )")
    p2_y -= 4.5 * mm
    c.drawString(margin + 5 * mm, p2_y, f"2. MSME-DFO: MUMBAI ( MAHARASHTRA )")
    p2_y -= 12 * mm
    
    # Bottom Banner Box with QR code and CHAMPIONS logo
    banner_box_y = p2_y - 35 * mm
    banner_box_h = 38 * mm
    c.setStrokeColor(colors.HexColor("#CCCCCC"))
    c.roundRect(margin, banner_box_y, content_w, banner_box_h, 4, stroke=1, fill=0)
    
    # QR code on left
    draw_qr_code(c, margin + 8 * mm, banner_box_y + 5 * mm, 28 * mm, f"https://udyamregistration.gov.in/verify/{b['udyam_no']}")
    
    # Champions Emblem Graphic on far right
    champ_x = width - margin - 24 * mm
    champ_y = banner_box_y + 19 * mm
    c.setFillColor(colors.HexColor("#F57C00"))
    c.circle(champ_x, champ_y, 14 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white)
    c.circle(champ_x, champ_y, 12 * mm, stroke=0, fill=1)
    c.setFillColor(colors.HexColor("#D84315"))
    c.setFont("Helvetica-Bold", 10)
    c.drawCentredString(champ_x, champ_y + 3 * mm, "BE A")
    c.setFont("Helvetica-Bold", 11)
    c.drawCentredString(champ_x, champ_y - 1.5 * mm, "CHAMPION")
    c.setFont("Helvetica", 5.5)
    c.setFillColor(colors.black)
    c.drawCentredString(champ_x, champ_y - 5.5 * mm, "with the Ministry of MSME")
    
    # Portal links inside banner
    c.setFont("Helvetica-Bold", 8)
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.drawString(margin + 42 * mm, banner_box_y + 22 * mm, "Visit : www.msme.gov.in ; www.dcmsme.gov.in")
    c.drawString(margin + 42 * mm, banner_box_y + 16 * mm, "www.champions.gov.in")
    c.setFont("Helvetica", 7.5)
    c.setFillColor(colors.HexColor("#333333"))
    c.drawString(margin + 42 * mm, banner_box_y + 9 * mm, "Follow us @minmsme & @msmechampions")
    
    c.showPage()
    c.save()
