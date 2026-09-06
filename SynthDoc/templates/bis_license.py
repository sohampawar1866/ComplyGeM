"""
Bureau of Indian Standards (BIS) Licence Endorsement Generator
--------------------------------------------------------------
Generates high-fidelity BIS Licence Endorsement / Attachment to Licence No. CM/L-
matching the official Bureau of Indian Standards document layout from the hackathon photos.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Table, TableStyle, Paragraph
from reportlab.lib.styles import ParagraphStyle
from templates.helpers import draw_watermark, draw_bis_logo, draw_stamp

def generate_bis_license(pdf_path, b):
    c = canvas.Canvas(pdf_path, pagesize=A4)
    width, height = A4
    margin = 18 * mm
    content_w = width - 2 * margin
    
    draw_watermark(c, width, height)
    
    # Top Section
    top_y = height - 25 * mm
    
    # Left: BIS Logo + Hindi/English Typography
    draw_bis_logo(c, margin + 12 * mm, top_y + 2 * mm, size=65)
    
    c.setFillColor(colors.HexColor("#0D47A1"))
    c.setFont("MuktaBold", 13.5)
    c.drawString(margin + 26 * mm, top_y + 6 * mm, "भारतीय मानक ब्यूरो")
    c.setFont("Helvetica-Bold", 12)
    c.drawString(margin + 26 * mm, top_y + 1.2 * mm, "Bureau of Indian Standards")
    c.setFont("Helvetica", 8)
    c.setFillColor(colors.HexColor("#333333"))
    c.drawString(margin + 26 * mm, top_y - 3.5 * mm, "The National Standards Body of India")
    
    # Right: Communication Address
    comm_x = width - margin - 75 * mm
    c.setFont("Helvetica-Bold", 7.5)
    c.setFillColor(colors.black)
    c.drawString(comm_x, top_y + 16 * mm, "For any other")
    c.drawString(comm_x, top_y + 13 * mm, "communication")
    
    c.setFont("Helvetica-Bold", 7)
    c.drawString(comm_x, top_y + 6 * mm, "Address:")
    c.setFont("Helvetica", 6.5)
    c.drawString(comm_x + 18 * mm, top_y + 6 * mm, "Mumbai Branch Office-I-")
    c.drawString(comm_x + 18 * mm, top_y + 2.5 * mm, "Manakalaya, E-9 Road No 8,")
    c.drawString(comm_x + 18 * mm, top_y - 1 * mm, "M.I.D.C. Andheri East, Mumbai,")
    c.drawString(comm_x + 18 * mm, top_y - 4.5 * mm, "MUMBAI")
    c.drawString(comm_x + 18 * mm, top_y - 8 * mm, "CITY, MAHARASHTRA, 400093")
    
    c.setFont("Helvetica-Bold", 7)
    c.drawString(comm_x, top_y - 13 * mm, "Phone:")
    c.setFont("Helvetica", 6.5)
    c.drawString(comm_x + 18 * mm, top_y - 13 * mm, "022-28329295, 28327892")
    
    c.setFont("Helvetica-Bold", 7)
    c.drawString(comm_x, top_y - 17 * mm, "Fax:")
    c.setFont("Helvetica", 6.5)
    c.drawString(comm_x + 18 * mm, top_y - 17 * mm, "02228364820")
    
    c.setFont("Helvetica-Bold", 7)
    c.drawString(comm_x, top_y - 21 * mm, "E-Mail:")
    c.setFont("Helvetica", 6.5)
    c.drawString(comm_x + 18 * mm, top_y - 21 * mm, "mubo1@bis.gov.in")
    
    c.setFont("Helvetica-Bold", 7)
    c.drawString(comm_x, top_y - 25 * mm, "Web:")
    c.setFont("Helvetica", 6.5)
    c.drawString(comm_x + 18 * mm, top_y - 25 * mm, "www.bis.org.in,")
    c.drawString(comm_x + 18 * mm, top_y - 28.5 * mm, "www.manakonline.in")
    
    # Title
    curr_y = top_y - 40 * mm
    c.setFont("Helvetica-Bold", 13)
    c.setFillColor(colors.black)
    c.drawCentredString(width / 2, curr_y, "BUREAU OF INDIAN STANDARDS")
    
    curr_y -= 6 * mm
    c.setFont("Helvetica-Bold", 9.5)
    cml_no = b.get("bis_cml_no", "CM/L-XX001XX610")
    c.drawCentredString(width / 2, curr_y, f"Attachment to Licence No. {cml_no}")
    
    # Table Header & Content
    curr_y -= 8 * mm
    tbl_x = margin
    
    style_bis_h = ParagraphStyle('BisH', fontName='Helvetica-Bold', fontSize=7.2, leading=8.5, textColor=colors.black)
    style_bis_c = ParagraphStyle('BisC', fontName='Helvetica', fontSize=7, leading=8.5, textColor=colors.black)
    style_bis_cb = ParagraphStyle('BisCB', fontName='Helvetica-Bold', fontSize=7, leading=8.5, textColor=colors.black)
    
    factory_addr = f"<b>{b['name']}</b><br/>{b.get('door_no', 'Plot 14')}, {b.get('premises', 'Industrial Area')}<br/>{b['city']}, District {b['district']},<br/>Pin - {b['pincode']}"
    product = b.get("bis_product", "ALUMINIUM AND ALUMINIUM ALLOY BARE FOIL FOR FOOD PACKAGING")
    
    bis_data = [
        [
            Paragraph("<b>CM/L-No</b>", style_bis_h),
            Paragraph("<b>Name of the Licensee with the<br/>Factory Address</b>", style_bis_h),
            Paragraph("<b>Name of the Product</b>", style_bis_h),
            Paragraph("<b>Indian Standard No.</b>", style_bis_h)
        ],
        [
            Paragraph(cml_no, style_bis_c),
            Paragraph(factory_addr, style_bis_c),
            Paragraph(f"<b>{product}</b>", style_bis_cb),
            Paragraph(f"<b>{b.get('bis_standard', 'IS 15392 : 2003')}</b>", style_bis_cb)
        ]
    ]
    
    bis_cols = [26 * mm, 52 * mm, 60 * mm, 36 * mm]
    bis_tbl = Table(bis_data, colWidths=bis_cols)
    bis_tbl.setStyle(TableStyle([
        ('BOX', (0,0), (-1,-1), 0.8, colors.black),
        ('LINEBELOW', (0,0), (-1,0), 0.8, colors.black),
        ('INNERGRID', (0,0), (-1,-1), 0.5, colors.HexColor("#CBD5E1")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('LEFTPADDING', (0,0), (-1,-1), 3),
        ('RIGHTPADDING', (0,0), (-1,-1), 3),
    ]))
    bw, bh = bis_tbl.wrapOn(c, content_w, 100 * mm)
    bis_tbl.drawOn(c, tbl_x, curr_y - bh)
    
    row_bottom = curr_y - bh
    
    # Endorsement Paragraph
    curr_y = row_bottom - 12 * mm
    c.setFont("Helvetica-Bold", 8.5)
    endorsement_title = b.get("bis_endorsement_no", "Endorsement No. 3 Dated 01-Jun-2022")
    c.drawCentredString(width / 2, curr_y, endorsement_title)
    
    curr_y -= 10 * mm
    valid_from = b.get("bis_valid_from", "01/06/2022")
    valid_until = b.get("bis_valid_until", "29/06/2023")
    
    style_endorse = ParagraphStyle('Endorse', fontName='Helvetica', fontSize=8, leading=11, textColor=colors.black)
    endorse_text = (
        f"Whereas, the licence was valid upto {valid_from}.<br/><br/>"
        f"Now, consequent upon renewal, the validity of the licence given in schedule of the Licence Dated {valid_from} "
        f"has been extended from {valid_from} to {valid_until}.<br/><br/>"
        f"Other terms and conditions of licence remain same."
    )
    p_endorse = Paragraph(endorse_text, style_endorse)
    ew, eh = p_endorse.wrapOn(c, content_w, 100 * mm)
    p_endorse.drawOn(c, margin, curr_y - eh)
    curr_y -= eh + 8 * mm
    
    # Official Stamp if Expired or Valid
    if b.get("bis_is_expired", False):
        draw_stamp(c, margin + 45 * mm, curr_y - 25 * mm, text1="FLAGGED: EXPIRED LICENCE", text2="VALIDITY LAPSED UNDER IS 15392", color_hex="#C62828", angle=-8)
    else:
        draw_stamp(c, margin + 45 * mm, curr_y - 25 * mm, text1="BIS VALIDITY VERIFIED", text2="OPERATIVE ON MANAKONLINE PORTAL", color_hex="#2E7D32", angle=6)
        
    # Signature block
    curr_y -= 38 * mm
    c.setFont("Helvetica-Bold", 8.5)
    c.drawString(margin, curr_y, "Branch Head (Mumbai Branch Office-I)")
    
    # Footer Section
    c.setLineWidth(0.6)
    c.line(margin, 22 * mm, width - margin, 22 * mm)
    c.setFont("Helvetica", 6.5)
    c.drawCentredString(width / 2, 18 * mm, "Manak Bhavan, 9 Bahadur Shah Zafar Marg, New Delhi 110002, 9 Bahadur Shah Zafar Marg, DELHI, 110002")
    c.drawCentredString(width / 2, 14 * mm, "Contact No: +91 11 23230131, 23233375, 23239402   Fax: +91 11 23234062, 232   Email: info@bis.gov.in")
    
    c.showPage()
    c.save()
