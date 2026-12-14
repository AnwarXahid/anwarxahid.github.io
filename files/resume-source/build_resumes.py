"""Build three selectable-text, single-column application PDFs. Requires reportlab.
Run from any directory: python3 files/resume-source/build_resumes.py
"""
from pathlib import Path
import shutil
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether, HRFlowable
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
FONTS = Path('/usr/share/fonts/truetype')
for name, file in [
    ('Body', 'lato/Lato-Regular.ttf'),
    ('Body-Bold', 'lato/Lato-Bold.ttf'),
    ('Display', 'liberation2/LiberationSerif-Regular.ttf'),
]:
    pdfmetrics.registerFont(TTFont(name, str(FONTS / file)))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Body-Bold')
INK = HexColor('#142c32')
ACCENT = HexColor('#175f58')
MUTED = HexColor('#43585c')
RULE = HexColor('#a9c6bf')
styles = {
    'name': ParagraphStyle('name', fontName='Display', fontSize=40, leading=43, textColor=INK),
    'role': ParagraphStyle('role', fontName='Body-Bold', fontSize=11, leading=16, textColor=ACCENT, spaceAfter=8),
    'contact': ParagraphStyle('contact', fontName='Body', fontSize=9.4, leading=13, textColor=MUTED),
    'intro': ParagraphStyle('intro', fontName='Body', fontSize=11.4, leading=16, textColor=INK, spaceAfter=7),
    'section': ParagraphStyle('section', fontName='Body-Bold', fontSize=11, leading=15, textColor=ACCENT, spaceBefore=7, spaceAfter=5, keepWithNext=True),
    'title': ParagraphStyle('title', fontName='Body-Bold', fontSize=11, leading=14, textColor=INK, spaceBefore=4, spaceAfter=2, keepWithNext=True),
    'meta': ParagraphStyle('meta', fontName='Body', fontSize=9.5, leading=13, textColor=MUTED, spaceAfter=4),
    'body': ParagraphStyle('body', fontName='Body', fontSize=10.5, leading=14.5, textColor=INK, spaceAfter=5),
    'bullet': ParagraphStyle('bullet', fontName='Body', fontSize=10.5, leading=14.5, textColor=INK, leftIndent=11, firstLineIndent=-10, spaceAfter=5),
}

def p(text, kind='body'):
    return Paragraph(text, styles[kind])

def section(story, title):
    rule = HRFlowable(width='100%', thickness=0.55, color=RULE, spaceBefore=8)
    rule.keepWithNext = True
    story.append(rule)
    story.append(p(title.upper(), 'section'))

def entry(story, title, detail, bullets=()):
    # Keep the heading, metadata and first bullet together; avoid orphaned titles.
    block = [p(title, 'title'), p(detail, 'meta')]
    if bullets:
        block.append(p('- ' + bullets[0], 'bullet'))
    story.append(KeepTogether(block))
    story.extend(p('- ' + x, 'bullet') for x in bullets[1:])

def header(story, version):
    label = 'Academic CV' if version != 'Industry' else 'Research Engineering Résumé'
    story.extend([
        p('Anwar Hossain Zahid', 'name'),
        p(f'{label}  /  AI Reliability, Evaluation &amp; ML Systems', 'role'),
        p('Ames, Iowa  |  +1-515-766-1601  |  <link href="mailto:ahzahid@iastate.edu">ahzahid@iastate.edu</link>', 'contact'),
        p('<link href="https://anwarzahid.tech">anwarzahid.tech</link>  |  <link href="https://github.com/AnwarXahid">GitHub</link>  |  <link href="https://www.linkedin.com/in/anwar-hossain-zahid-a46195108/">LinkedIn</link>', 'contact'),
        Spacer(1, 11),
    ])

def education(s):
    section(s, 'Education')
    entry(s, 'Ph.D. in Computer Science', 'Iowa State University | Spring 2023 - Present')
    entry(s, 'B.Sc. in Computer Science and Engineering', 'Bangladesh University of Engineering and Technology (BUET) | Aug 2014 - Oct 2018')

def mayo(s):
    entry(s, 'Visiting Scholar | Mayo Clinic', 'Rochester, Minnesota | Fall 2026', [
        'Contributed to expanding a research database for maternal-fetal record linkage in the Department of Obstetrics and Gynecology.'])

def research(s):
    entry(s, 'Differential Debugging Framework for ML Model Versions', 'Iowa State University | Fall 2023 - Present | Advisor: Dr. Wei Le', [
        'Developing a differential debugging framework that compares ML model versions and uses learned invariants to pinpoint behavioral regressions.'])
    entry(s, 'Computing Graduate Intern | Lawrence Livermore National Laboratory',
          'Parallel Systems Group | May 2024 - Aug 2024 | Supervisor: Dr. Ignacio Laguna', [
        'Added HIP code generation to Varity to support floating-point comparisons across NVIDIA and AMD GPUs.',
        'Presented cross-platform GPU numerics at the LLNL Summer SLAM &amp; Poster Symposium and earned an Honorable Mention.'])

def earlier_research(s):
    entry(s, 'Virtual Internship System', 'BUET | Jan 2020 - Jan 2021 | Supervisor: Dr. Abu Sayed Md. Latiful Hoque', [
        'Designed a virtual internship platform for benchmarking software development skills in blended academic and industry settings.'])
    entry(s, 'Multi-Camera 3D Scene Reconstruction', 'BUET | Dec 2018 - Oct 2019 | Supervisor: Dr. Md. Monirul Islam', [
        'Proposed a system for reconstructing 3D scenes from multiple static CCTV cameras.'])

def jobs(s):
    entry(s, 'Software Engineer, R&amp;D (E-governance) | Reve Systems', 'Nov 2020 - May 2022', [
        'Developed government ERP workflows spanning procurement, accounting, and compliance.',
        'Projects included Bond Management Automation for the National Board of Revenue and Parliament Resource Planning.'])
    entry(s, 'Software Engineer, R&amp;D (Artificial Intelligence) | ERA-InfoTech', 'Nov 2019 - Nov 2020', [
        'Built banking solutions spanning a FinTech chatbot, face recognition with spoof detection, remittance integration, and robotic process automation.'])
    entry(s, 'Junior Software Developer, R&amp;D (Mobile) | Walton Digi-Tech', 'Dec 2018 - Oct 2019', [
        'Developed a custom Android ROM for the MTK6580 system-on-chip and notification features for feature-phone operating systems.'])

PUBS = [
    ('Shaila Sharmin, Anwar Hossain Zahid, Subhankar Bhattacharjee, Chiamaka Igwilo, Miryung Kim, and Wei Le.', 'Automatically Detecting Numerical Instability in Machine Learning Applications via Soft Assertions.', 'Proceedings of the ACM on Software Engineering, 2(FSE):2806-2827, 2025.'),
    ('Anwar Hossain Zahid, Monoshi Kumar Roy, and Swarna Das.', 'Evaluation of Hate Speech Detection Using Large Language Models and Geographical Contextualization.', '<link href="https://arxiv.org/abs/2502.19612" color="#175f58">arXiv:2502.19612</link>, 2025. Preprint.'),
    ('Anwar Hossain Zahid, Ignacio Laguna, and Wei Le.', 'Testing GPU Numerics: Finding Numerical Differences Between NVIDIA and AMD GPUs.', '<link href="https://arxiv.org/abs/2410.09172" color="#175f58">arXiv:2410.09172</link>, 2024. Preprint.'),
    ('Raihan Mia, Anwar Hossin Zahid, Bipul Chandra Dev Nath, and Abu Sayed Md Latiful Hoque.', 'A Conceptual Design of Virtual Internship System to Benchmark Software Development Skills in a Blended Learning Environment.', '23rd International Conference on Computer and Information Technology (ICCIT), pp. 1-6. IEEE, 2020.'),
]

def publications(s, short=False):
    section(s, 'Selected Publications' if short else 'Publications')
    for authors, title, venue in PUBS[:3] if short else PUBS:
        s.append(KeepTogether([p('<b>' + title + '</b>'), p(venue if short else authors + ' ' + venue)]))

def teaching(s):
    section(s, 'Teaching and Curriculum Development')
    entry(s, 'Teaching Assistant | Iowa State University', 'Department of Computer Science | Spring 2023 - Present', [
        'Taught COM S 127 introductory programming labs and recitations; developed course materials, assessments, and grading rubrics; graded assignments and exams.',
        'Delivered lectures for COM S 472/572 (Principles of Artificial Intelligence), covering for Prof. Jin Tian and Prof. Yan-Bin Jia.'])
    entry(s, 'Curriculum Development | Iowa State University', 'Collaborators: Prof. Wei Le and Prof. Qi Li', [
        'Helped design COMS 3710X: Introduction to Foundation Models I and COMS 3720X: Introduction to Foundation Models II.'])

def skills(s, full=False):
    section(s, 'Technical Skills')
    lines = [
        '<b>Languages:</b> Python, C, C++, Java, JavaScript, SQL (Oracle, MySQL), Dart',
        '<b>ML evaluation:</b> LLM benchmarking, model regression testing, error analysis, PyTorch, TensorFlow, Keras',
        '<b>Reliability and GPU systems:</b> Differential testing, invariant learning, program analysis, floating-point testing, CUDA, HIP',
        '<b>Software engineering:</b> TypeScript, Docker, Linux, Spring Boot, Flask, Django, Node.js, Flutter',
        '<b>Learning targets:</b> Agent trace evaluation, retrieval-augmented generation (RAG) evaluation, and LLM post-training']
    if full:
        lines.extend(['<b>Additional tools:</b> Network Simulator-2, Cisco Packet Tracer', '<b>Hardware:</b> ATmega32, Arduino, HiKey960, NeonKey'])
    s.extend(p(x) for x in lines)

def projects(s):
    section(s, 'Professional Projects')
    for title, dates, detail in [
        ('Bond Management Automation', 'Sep 2021 - May 2022', 'ERP system for domestic and international bond management at the National Board of Revenue, Bangladesh.'),
        ('Parliament Resource Planning', 'Nov 2020 - Aug 2021', 'Resource planning for accounting, procurement, project management, risk, compliance, and supply chain operations.'),
        ('Robotic Process Automation for Agent Banking', 'May 2020 - Nov 2020', 'Automated transaction verification for exchange houses, including Transfast and Western Union.'),
        ('Foreign Remittance System | Bank Asia', 'Apr 2020 - Nov 2020', 'Integrated money transfer company workflows with the core banking system.'),
        ('Face Recognition Attendance System', 'Jan 2020 - Mar 2020', 'Real-time attendance system with spoof detection.'),
        ('AVA Chatbot | Bank Asia', 'Nov 2019 - Mar 2020', 'Developed a banking chatbot supporting account opening, balance inquiries, and other electronic banking services.'),
        ('Feature-Phone OS Enhancements | Walton', 'May 2019 - Jul 2019', 'Developed a notification feature for Walton feature phones.'),
        ('Custom Android ROM | Walton', 'Dec 2018 - Oct 2019', 'Developed a custom Android ROM for the MTK6580 system-on-chip.')]:
        entry(s, title, dates, [detail])

def service_awards(s):
    section(s, 'Professional Service')
    entry(s, 'Journal Reviewer | Computer Science and Information Systems (ComSIS)', '2026', [
        'Reviewed a manuscript submitted to the journal.'])
    section(s, 'Leadership')
    entry(s, "Student Coordinator | CSE Fest '18, BUET", 'May 2018', [
        'Coordinated a two-tier team of 40 people and organized more than 10 events, including an inter-university programming contest and hackathon.'])
    entry(s, 'General Secretary | Student Association of Mymensingh, BUET', 'Aug 2017 - Dec 2018', [
        'Coordinated more than 200 active members, volunteers, and alumni for annual cultural events and a picnic.'])
    section(s, 'Honors and Scholarships')
    for x in ['Honorable Mention, Summer SLAM &amp; Poster Symposium, Lawrence Livermore National Laboratory, 2024.', 'Technical Scholarship, BUET.', 'Education Board Merit Scholarships, Ministry of Education, Bangladesh; top 1% in combined SSC/HSC public examination merit lists.']:
        s.append(p('- ' + x, 'bullet'))

def footer(c, doc):
    c.setStrokeColor(RULE)
    c.setLineWidth(0.55)
    c.line(45, 41, 567, 41)
    c.setFont('Body', 8.5)
    c.setFillColor(MUTED)
    c.drawString(45, 27, 'ANWAR HOSSAIN ZAHID')
    c.drawRightString(567, 27, str(doc.page))

def build(variant):
    s = []
    header(s, variant)
    if variant == 'Industry':
        summary = (
            'I build tools for finding failures in ML systems. At Lawrence Livermore, I extended a GPU test generator '
            'to compare NVIDIA and AMD results. At Iowa State, I study model regressions and coauthored FSE research '
            'on detecting numerical instability. My software engineering background spans banking and government systems.'
        )
    else:
        summary = (
            'My research asks how to detect and diagnose failures in machine learning systems. At Iowa State, I study '
            'behavioral regressions across model versions and coauthored FSE work on numerical instability. I am also '
            'interested in how to verify agent actions and check the evidence behind AI-generated claims.'
        )
    s.append(p(summary, 'intro'))
    section(s, 'Research and Applied ML')
    mayo(s)
    research(s)
    if variant == 'Industry':
        skills(s)
        s.append(PageBreak())
        section(s, 'Engineering Experience')
        jobs(s)
        education(s)
        publications(s, True)
        section(s, 'Teaching and Service')
        s.append(p('Taught introductory programming at Iowa State, delivered guest lectures in artificial intelligence, and helped design two courses on foundation models. Journal reviewer for Computer Science and Information Systems (2026).'))
    else:
        education(s)
        if variant == 'Academic':
            section(s, 'Earlier Research')
            earlier_research(s)
        s.append(PageBreak())
        publications(s)
        teaching(s)
        skills(s, variant == '')
        s.append(PageBreak())
        section(s, 'Engineering Experience')
        jobs(s)
        service_awards(s)
        if variant == '':
            s.append(PageBreak())
            projects(s)
            section(s, 'Earlier Research')
            earlier_research(s)
    name = 'Anwar_Resume' + ('_' + variant if variant else '')
    title = 'Anwar Hossain Zahid | ' + ('Research Engineering Résumé' if variant == 'Industry' else 'Academic CV')
    doc = SimpleDocTemplate(str(OUT / (name + '.pdf')), pagesize=(612, 792), rightMargin=45, leftMargin=45,
        topMargin=42, bottomMargin=54, title=title, author='Anwar Hossain Zahid', invariant=True)
    doc.build(s, onFirstPage=footer, onLaterPages=footer)
    shutil.copyfile(OUT / (name + '.pdf'), ROOT / 'files' / (name + '.pdf'))

if __name__ == '__main__':
    for variant in ['', 'Academic', 'Industry']:
        build(variant)
    shutil.copyfile(OUT / 'Anwar_Resume.pdf', ROOT / 'files/resume.pdf')
