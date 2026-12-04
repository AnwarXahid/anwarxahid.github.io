"""Build three selectable-text, single-column application PDFs. Requires reportlab.
Run from any directory: python3 files/resume-source/build_resumes.py
"""
from pathlib import Path
from html import escape
import shutil
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output/pdf'
OUT.mkdir(parents=True, exist_ok=True)
FONT = Path('/usr/share/fonts/truetype/dejavu')
for name, file in [('Body', 'DejaVuSans.ttf'), ('Body-Bold', 'DejaVuSans-Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONT / file)))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Body-Bold', italic='Body', boldItalic='Body-Bold')
INK = HexColor('#182b40')
styles = {
    'name': ParagraphStyle('name', fontName='Body-Bold', fontSize=21, leading=25, textColor=INK, spaceAfter=5),
    'contact': ParagraphStyle('contact', fontName='Body', fontSize=9, leading=13, spaceAfter=3),
    'section': ParagraphStyle('section', fontName='Body-Bold', fontSize=11, leading=15, textColor=INK, spaceBefore=12, spaceAfter=6, keepWithNext=True),
    'title': ParagraphStyle('title', fontName='Body-Bold', fontSize=10, leading=14, spaceBefore=5, spaceAfter=2, keepWithNext=True),
    'body': ParagraphStyle('body', fontName='Body', fontSize=9.4, leading=13.6, spaceAfter=5),
    'bullet': ParagraphStyle('bullet', fontName='Body', fontSize=9.4, leading=13.6, leftIndent=11, firstLineIndent=-9, spaceAfter=4),
}

def p(text, kind='body'):
    return Paragraph(text, styles[kind])

def section(story, title):
    story.append(p(title.upper(), 'section'))

def entry(story, title, detail, bullets=()):
    # Keep the heading, metadata and first bullet together; avoid orphaned titles.
    block = [p(title, 'title'), p(detail)]
    if bullets:
        block.append(p('- ' + bullets[0], 'bullet'))
    story.append(KeepTogether(block))
    story.extend(p('- ' + x, 'bullet') for x in bullets[1:])

def header(story, version):
    story.extend([p('Anwar Hossain Zahid', 'name'),
        p('Ames, Iowa | +1-515-766-1601 | <link href="mailto:ahzahid@iastate.edu">ahzahid@iastate.edu</link>', 'contact'),
        p('<link href="https://anwarxahid.github.io">anwarxahid.github.io</link> | <link href="https://github.com/AnwarXahid">github.com/AnwarXahid</link>', 'contact'),
        p('<link href="https://www.linkedin.com/in/anwar-hossain-zahid-a46195108/">linkedin.com/in/anwar-hossain-zahid-a46195108/</link>', 'contact')])

def education(s):
    section(s, 'Education')
    entry(s, 'Ph.D. in Computer Science', 'Iowa State University | Spring 2023 - Present')
    entry(s, 'B.Sc. in Computer Science and Engineering', 'Bangladesh University of Engineering and Technology (BUET) | Aug 2014 - Oct 2018')

def mayo(s):
    entry(s, 'Visiting Scholar | Mayo Clinic', 'Rochester, Minnesota | Fall 2026', [
        'Research internship through the visiting scholar program in the Department of Obstetrics and Gynecology.',
        'Working on Research Database Expansion for Maternal-Fetal Record Linkage.'])

def research(s, full=True):
    entry(s, 'Differential Debugging Framework for ML Model Versions', 'Iowa State University | Fall 2023 - Present | Advisor: Dr. Wei Le', [
        'Developing methods to analyze behavioral inconsistencies across model versions using differential testing and invariant learning.'])
    entry(s, 'Floating-Point Arithmetic Across Compilers', 'Lawrence Livermore National Laboratory | Summer 2024 - Fall 2024<br/>Supervisor: Dr. Ignacio Laguna, Parallel Systems Group', [
        'Investigated numerical differences between NVIDIA and AMD GPUs across compiler toolchains.'])
    if full:
        entry(s, 'Virtual Internship System', 'BUET | Jan 2020 - Jan 2021 | Supervisor: Dr. Abu Sayed Md. Latiful Hoque', [
            'Designed a virtual internship platform for benchmarking software development skills in blended academic and industry settings.'])
        entry(s, 'Scene Reconstruction from Multiple Static CCTV Cameras', 'BUET | Dec 2018 - Oct 2019 | Supervisor: Dr. Md. Monirul Islam', [
            'Proposed a multi-camera 3D scene reconstruction system for surveillance and smart-city applications.'])

def jobs(s, include_mayo=True):
    if include_mayo:
        mayo(s)
    entry(s, 'Computing Graduate Intern | Lawrence Livermore National Laboratory', 'Parallel Systems Group | May 2024 - Aug 2024', [
        'Built tooling for cross-platform floating-point precision analysis across heterogeneous GPU architectures, including HIP backend code generation for the Varity project.',
        'Earned an Honorable Mention at the LLNL Summer SLAM &amp; Poster Symposium (2024).'])
    entry(s, 'Software Engineer, R&amp;D (E-governance) | Reve Systems', 'Nov 2020 - May 2022', [
        'Worked on ERP, procurement, accounting, and compliance systems for government operations.',
        'Projects included Bond Management Automation for the National Board of Revenue and Parliament Resource Planning.'])
    entry(s, 'Software Engineer, R&amp;D (Artificial Intelligence) | ERA-InfoTech', 'Nov 2019 - Nov 2020', [
        'Built banking solutions spanning a FinTech chatbot, face recognition with spoof detection, remittance integration, and robotic process automation.'])
    entry(s, 'Junior Software Developer, R&amp;D (Mobile) | Walton Digi-Tech', 'Dec 2018 - Oct 2019', [
        'Developed a custom Android ROM for the MTK6580 system-on-chip and notification features for feature-phone operating systems.'])

PUBS = [
    ('Shaila Sharmin, Anwar Hossain Zahid, Subhankar Bhattacharjee, Chiamaka Igwilo, Miryung Kim, and Wei Le.', 'Automatically Detecting Numerical Instability in Machine Learning Applications via Soft Assertions.', 'Proceedings of the ACM on Software Engineering, 2(FSE):2806-2827, 2025.'),
    ('Anwar Hossain Zahid, Monoshi Kumar Roy, and Swarna Das.', 'Evaluation of Hate Speech Detection Using Large Language Models and Geographical Contextualization.', 'arXiv:2502.19612, 2025. Preprint.'),
    ('Anwar Hossain Zahid, Ignacio Laguna, and Wei Le.', 'Testing GPU Numerics: Finding Numerical Differences Between NVIDIA and AMD GPUs.', 'arXiv:2410.09172, 2024. Preprint.'),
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
        '<b>Languages:</b> Python, Java, C, C++, JavaScript, SQL (Oracle, MySQL), Dart',
        '<b>ML and systems:</b> PyTorch, TensorFlow, Keras, CUDA/HIP, differential testing, program analysis, ML testing',
        '<b>Frameworks:</b> Spring Boot, Spring MVC, Flask, Django, Node.js, AngularJS, Vue.js, Flutter, React Native',
        '<b>Tools and platforms:</b> Docker, Linux, Android, HTML/CSS, Bootstrap, MATLAB, Dialogflow, LaTeX']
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
    c.setFont('Body', 8)
    c.setFillColor(INK)
    c.drawString(43, 26, 'Anwar Hossain Zahid')
    c.drawRightString(569, 26, str(doc.page))

def build(variant):
    s = []
    header(s, variant)
    section(s, 'Research Profile' if variant == 'Academic' else 'Professional Summary')
    s.append(p('Ph.D. candidate in Computer Science at Iowa State University studying machine learning reliability, differential debugging, and software engineering. Coauthor of an FSE 2025 publication, with research experience at Mayo Clinic and Lawrence Livermore National Laboratory and prior software engineering experience in government, banking, and mobile systems.'))
    if variant == 'Industry':
        skills(s)
        section(s, 'Professional Experience')
        jobs(s)
        s.append(PageBreak())
        section(s, 'Research Experience')
        research(s, False)
        education(s)
        publications(s, True)
        section(s, 'Leadership and Service')
        s.append(p("Journal reviewer for Computer Science and Information Systems (ComSIS), 2026. Coordinated 40 team members and more than 10 events for BUET CSE Fest '18. Served as General Secretary of the Student Association of Mymensingh, coordinating more than 200 members, volunteers, and alumni."))
    elif variant == 'Academic':
        education(s)
        section(s, 'Research Experience')
        mayo(s)
        research(s)
        s.append(PageBreak())
        publications(s)
        teaching(s)
        skills(s)
        s.append(PageBreak())
        section(s, 'Professional Experience')
        jobs(s, False)
        service_awards(s)
    else:
        education(s)
        section(s, 'Research Experience')
        research(s)
        s.append(PageBreak())
        section(s, 'Professional Experience')
        jobs(s)
        publications(s)
        s.append(PageBreak())
        projects(s)
        skills(s, True)
        s.append(PageBreak())
        teaching(s)
        service_awards(s)
    name = 'Anwar_Resume' + ('_' + variant if variant else '')
    doc = SimpleDocTemplate(str(OUT / (name + '.pdf')), pagesize=(612, 792), rightMargin=43, leftMargin=43,
        topMargin=35, bottomMargin=43, title=name.replace('_', ' '), author='Anwar Hossain Zahid')
    doc.build(s, onFirstPage=footer, onLaterPages=footer)
    shutil.copyfile(OUT / (name + '.pdf'), ROOT / 'files' / (name + '.pdf'))

if __name__ == '__main__':
    for variant in ['', 'Academic', 'Industry']:
        build(variant)
    # Preserve the existing public CV URL.
    shutil.copyfile(OUT / 'Anwar_Resume.pdf', ROOT / 'files/resume.pdf')
