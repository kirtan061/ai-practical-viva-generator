import os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

def build_deck():
    prs = Presentation()
    # 16:9 Widescreen sizes
    prs.slide_width = Inches(13.33)
    prs.slide_height = Inches(7.5)

    blank_layout = prs.slide_layouts[6] # completely blank layout

    # Colors
    bg_color = RGBColor(10, 15, 30) # Slate-950 dark background
    white = RGBColor(255, 255, 255)
    gray = RGBColor(170, 175, 190)
    violet = RGBColor(139, 92, 246)
    emerald = RGBColor(16, 185, 129)
    red = RGBColor(239, 68, 68)
    orange = RGBColor(249, 115, 22)

    # Asset paths
    base_dir = os.path.dirname(os.path.dirname(__file__))
    assets_dir = os.path.join(base_dir, "frontend", "public", "assets")
    hero_path = os.path.join(assets_dir, "presentation_hero.jpg")
    features_path = os.path.join(assets_dir, "presentation_features.jpg")

    def apply_bg(slide):
        background = slide.background
        fill = background.fill
        fill.solid()
        fill.fore_color.rgb = bg_color

    # SLIDE 1: Title Hero (Split Screen)
    slide1 = prs.slides.add_slide(blank_layout)
    apply_bg(slide1)

    # Title Text Frame (Left)
    tx_frame = slide1.shapes.add_textbox(Inches(0.75), Inches(1.5), Inches(6.0), Inches(5.0)).text_frame
    tx_frame.word_wrap = True
    
    p0 = tx_frame.paragraphs[0]
    p0.text = "AI Practical & Viva Generator"
    p0.font.name = "Segoe UI"
    p0.font.size = Pt(44)
    p0.font.bold = True
    p0.font.color.rgb = white
    p0.space_after = Pt(14)

    p1 = tx_frame.add_paragraph()
    p1.text = "A Next-Gen SaaS Academic Lab Preparation Platform"
    p1.font.name = "Segoe UI"
    p1.font.size = Pt(20)
    p1.font.bold = True
    p1.font.color.rgb = violet
    p1.space_after = Pt(24)

    p2 = tx_frame.add_paragraph()
    p2.text = "Empowering engineering students with custom practical report synthesis, real-time voice viva evaluation, and localized syllabus indexing."
    p2.font.name = "Segoe UI"
    p2.font.size = Pt(14)
    p2.font.color.rgb = gray

    # Add Hero Image (Right)
    if os.path.exists(hero_path):
        slide1.shapes.add_picture(hero_path, Inches(7.25), Inches(1.5), Inches(5.3), Inches(4.5))

    # SLIDE 2: The Problem (Challenges list)
    slide2 = prs.slides.add_slide(blank_layout)
    apply_bg(slide2)

    # Slide Header
    tx_header = slide2.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.8), Inches(1.5)).text_frame
    p_h = tx_header.paragraphs[0]
    p_h.text = "The Problem in Laboratory Preparation"
    p_h.font.name = "Segoe UI"
    p_h.font.size = Pt(32)
    p_h.font.bold = True
    p_h.font.color.rgb = white
    
    p_sub = tx_header.add_paragraph()
    p_sub.text = "Why Traditional Methods Fall Short"
    p_sub.font.name = "Segoe UI"
    p_sub.font.size = Pt(16)
    p_sub.font.color.rgb = red

    # Cards layout (3 columns)
    cols = [
        {"title": "Manual Copy-Pasting", "desc": "Students blindly duplicate obsolete lab manuals without understanding theoretical concepts."},
        {"title": "Ineffective Viva Practice", "desc": "No training tool exists to test students verbally before facing external university examiners."},
        {"title": "Syllabus Divergence", "desc": "General AI engines lack contextual awareness of university-specific reference books and syllabus paths."}
    ]
    for idx, col in enumerate(cols):
        left_pos = Inches(0.75 + (idx * 4.0))
        tx_col = slide2.shapes.add_textbox(left_pos, Inches(2.2), Inches(3.6), Inches(4.5)).text_frame
        tx_col.word_wrap = True
        
        p_num = tx_col.paragraphs[0]
        p_num.text = f"0{idx+1}"
        p_num.font.name = "Segoe UI"
        p_num.font.size = Pt(36)
        p_num.font.bold = True
        p_num.font.color.rgb = red
        p_num.space_after = Pt(10)
        
        p_title = tx_col.add_paragraph()
        p_title.text = col["title"]
        p_title.font.name = "Segoe UI"
        p_title.font.size = Pt(18)
        p_title.font.bold = True
        p_title.font.color.rgb = white
        p_title.space_after = Pt(10)

        p_desc = tx_col.add_paragraph()
        p_desc.text = col["desc"]
        p_desc.font.name = "Segoe UI"
        p_desc.font.size = Pt(13)
        p_desc.font.color.rgb = gray

    # SLIDE 3: The Solution
    slide3 = prs.slides.add_slide(blank_layout)
    apply_bg(slide3)

    tx_header3 = slide3.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.8), Inches(1.5)).text_frame
    p_h3 = tx_header3.paragraphs[0]
    p_h3.text = "The Solution: Smart Study Agent"
    p_h3.font.name = "Segoe UI"
    p_h3.font.size = Pt(32)
    p_h3.font.bold = True
    p_h3.font.color.rgb = white
    
    p_sub3 = tx_header3.add_paragraph()
    p_sub3.text = "All-in-One Practical & Voice AI Mentor"
    p_sub3.font.name = "Segoe UI"
    p_sub3.font.size = Pt(16)
    p_sub3.font.color.rgb = emerald

    features = [
        {"title": "Lab Report Builder", "desc": "Generates Aim, Theory, Source Code, Explanations, and interactive Mermaid Flowcharts."},
        {"title": "Voice-Activated Viva", "desc": "Speaks lab exam questions, captures responses, and scores answers using Gemini API."},
        {"title": "PDF RAG Context", "desc": "Allows uploading syllabus books/notes to align study materials to local exams."},
        {"title": "Advanced Explainer", "desc": "Line-by-line logic breakdown, security/bug scans, and code optimizer."}
    ]
    for idx, feat in enumerate(features):
        left_pos = Inches(0.75 + (idx * 3.0))
        tx_col = slide3.shapes.add_textbox(left_pos, Inches(2.2), Inches(2.7), Inches(4.5)).text_frame
        tx_col.word_wrap = True
        
        p_num = tx_col.paragraphs[0]
        p_num.text = f"✔"
        p_num.font.name = "Segoe UI"
        p_num.font.size = Pt(30)
        p_num.font.bold = True
        p_num.font.color.rgb = emerald
        p_num.space_after = Pt(10)
        
        p_title = tx_col.add_paragraph()
        p_title.text = feat["title"]
        p_title.font.name = "Segoe UI"
        p_title.font.size = Pt(16)
        p_title.font.bold = True
        p_title.font.color.rgb = white
        p_title.space_after = Pt(10)

        p_desc = tx_col.add_paragraph()
        p_desc.text = feat["desc"]
        p_desc.font.name = "Segoe UI"
        p_desc.font.size = Pt(12)
        p_desc.font.color.rgb = gray

    # SLIDE 4: Architecture
    slide4 = prs.slides.add_slide(blank_layout)
    apply_bg(slide4)

    tx_header4 = slide4.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.8), Inches(1.5)).text_frame
    p_h4 = tx_header4.paragraphs[0]
    p_h4.text = "Technical Architecture"
    p_h4.font.name = "Segoe UI"
    p_h4.font.size = Pt(32)
    p_h4.font.bold = True
    p_h4.font.color.rgb = white
    
    p_sub4 = tx_header4.add_paragraph()
    p_sub4.text = "RAG Pipeline & LLM Engine"
    p_sub4.font.name = "Segoe UI"
    p_sub4.font.size = Pt(16)
    p_sub4.font.color.rgb = violet

    nodes = [
        {"step": "1. Upload File", "desc": "PDF/Image reference syllabus documents uploaded by the user."},
        {"step": "2. Embeddings", "desc": "SentenceTransformers (all-MiniLM-L6-v2) chunks and vectors text locally."},
        {"step": "3. Vector DB", "desc": "FAISS storage executes fast similarity vector search index lookups."},
        {"step": "4. Model Engine", "desc": "Gemini 2.0 Flash / 2.5 Pro processes context and user prompt."},
        {"step": "5. Lab Output", "desc": "Generates formatted manuals, voice replies, or MCQ answers."}
    ]
    for idx, node in enumerate(nodes):
        left_pos = Inches(0.75 + (idx * 2.38))
        tx_col = slide4.shapes.add_textbox(left_pos, Inches(2.2), Inches(2.2), Inches(4.5)).text_frame
        tx_col.word_wrap = True
        
        p_step = tx_col.paragraphs[0]
        p_step.text = node["step"]
        p_step.font.name = "Segoe UI"
        p_step.font.size = Pt(14)
        p_step.font.bold = True
        p_step.font.color.rgb = violet
        p_step.space_after = Pt(10)

        p_desc = tx_col.add_paragraph()
        p_desc.text = node["desc"]
        p_desc.font.name = "Segoe UI"
        p_desc.font.size = Pt(12)
        p_desc.font.color.rgb = gray

    # SLIDE 5: Technology Stack (Split Screen)
    slide5 = prs.slides.add_slide(blank_layout)
    apply_bg(slide5)

    tx_header5 = slide5.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(6.0), Inches(1.5)).text_frame
    p_h5 = tx_header5.paragraphs[0]
    p_h5.text = "Enterprise Tech Stack"
    p_h5.font.name = "Segoe UI"
    p_h5.font.size = Pt(32)
    p_h5.font.bold = True
    p_h5.font.color.rgb = white
    
    p_sub5 = tx_header5.add_paragraph()
    p_sub5.text = "Sleek, Fast, & Locally Engineered"
    p_sub5.font.name = "Segoe UI"
    p_sub5.font.size = Pt(16)
    p_sub5.font.color.rgb = violet

    tx_stack = slide5.shapes.add_textbox(Inches(0.75), Inches(2.2), Inches(6.0), Inches(4.5)).text_frame
    tx_stack.word_wrap = True
    
    techs = [
        ("Frontend UI", "React + TypeScript + TailwindCSS, Lucide Icons"),
        ("Backend Core", "FastAPI (Python) + SQLAlchemy, Uvicorn Server"),
        ("Storage Engine", "SQLite (Relational DB) + FAISS (Vector Store Index)"),
        ("AI Core", "Gemini 2.5 Pro & 2.0 Flash, Local SentenceTransformers")
    ]
    for label, desc in techs:
        p_t = tx_stack.add_paragraph()
        p_t.text = f"• {label}: "
        p_t.font.name = "Segoe UI"
        p_t.font.size = Pt(14)
        p_t.font.bold = True
        p_t.font.color.rgb = white
        
        # Add run of text to same paragraph
        run = p_t.add_run()
        run.text = desc
        run.font.name = "Segoe UI"
        run.font.size = Pt(13)
        run.font.color.rgb = gray
        p_t.space_after = Pt(12)

    if os.path.exists(features_path):
        slide5.shapes.add_picture(features_path, Inches(7.25), Inches(1.5), Inches(5.3), Inches(4.5))

    # SLIDE 6: Gamification
    slide6 = prs.slides.add_slide(blank_layout)
    apply_bg(slide6)

    tx_header6 = slide6.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.8), Inches(1.5)).text_frame
    p_h6 = tx_header6.paragraphs[0]
    p_h6.text = "Engagement & Calculations"
    p_h6.font.name = "Segoe UI"
    p_h6.font.size = Pt(32)
    p_h6.font.bold = True
    p_h6.font.color.rgb = white
    
    p_sub6 = tx_header6.add_paragraph()
    p_sub6.text = "Keeping Students on Track"
    p_sub6.font.name = "Segoe UI"
    p_sub6.font.size = Pt(16)
    p_sub6.font.color.rgb = orange

    points = [
        {"title": "Gamified Progress", "desc": "XP level up milestones, study hours logging, and active notification alerts."},
        {"title": "Academic Calculators", "desc": "Predict CGPA requirements and calculate lab attendance targets dynamically."},
        {"title": "Admin Dashboard Control", "desc": "Manage prompt variables, subject databases, and active system users."}
    ]
    for idx, pt in enumerate(points):
        left_pos = Inches(0.75 + (idx * 4.0))
        tx_col = slide6.shapes.add_textbox(left_pos, Inches(2.2), Inches(3.6), Inches(4.5)).text_frame
        tx_col.word_wrap = True
        
        p_num = tx_col.paragraphs[0]
        p_num.text = f"★"
        p_num.font.name = "Segoe UI"
        p_num.font.size = Pt(30)
        p_num.font.bold = True
        p_num.font.color.rgb = orange
        p_num.space_after = Pt(10)
        
        p_title = tx_col.add_paragraph()
        p_title.text = pt["title"]
        p_title.font.name = "Segoe UI"
        p_title.font.size = Pt(18)
        p_title.font.bold = True
        p_title.font.color.rgb = white
        p_title.space_after = Pt(10)

        p_desc = tx_col.add_paragraph()
        p_desc.text = pt["desc"]
        p_desc.font.name = "Segoe UI"
        p_desc.font.size = Pt(13)
        p_desc.font.color.rgb = gray

    # SLIDE 7: Conclusion
    slide7 = prs.slides.add_slide(blank_layout)
    apply_bg(slide7)

    tx_frame7 = slide7.shapes.add_textbox(Inches(2.0), Inches(2.0), Inches(9.33), Inches(4.0)).text_frame
    tx_frame7.word_wrap = True
    
    p0_7 = tx_frame7.paragraphs[0]
    p0_7.text = "Live Demonstration"
    p0_7.alignment = PP_ALIGN.CENTER
    p0_7.font.name = "Segoe UI"
    p0_7.font.size = Pt(48)
    p0_7.font.bold = True
    p0_7.font.color.rgb = white
    p0_7.space_after = Pt(14)

    p1_7 = tx_frame7.add_paragraph()
    p1_7.text = "Ready to explore the Future of Lab Prep?"
    p1_7.alignment = PP_ALIGN.CENTER
    p1_7.font.name = "Segoe UI"
    p1_7.font.size = Pt(24)
    p1_7.font.bold = True
    p1_7.font.color.rgb = violet
    p1_7.space_after = Pt(24)

    p2_7 = tx_frame7.add_paragraph()
    p2_7.text = "Thank you! Let's jump into the interactive user dashboard."
    p2_7.alignment = PP_ALIGN.CENTER
    p2_7.font.name = "Segoe UI"
    p2_7.font.size = Pt(14)
    p2_7.font.color.rgb = gray

    save_path = os.path.join(base_dir, "presentation.pptx")
    prs.save(save_path)
    print(f"Presentation saved successfully to: {save_path}")

if __name__ == "__main__":
    build_deck()
