export const profile = {
  name: "Anwar Hossain Zahid",
  role: "PhD student in Computer Science",
  institution: "Iowa State University",
  location: "Ames, Iowa",
  description: "I’m Anwar Hossain Zahid, a PhD student at Iowa State University. I study how to catch hallucinations, verify AI agents, and explain when a model goes wrong.",
  email: "ahzahid@iastate.edu",
  cv: "/files/Anwar_Resume_Academic.pdf",
  portrait: "/assets/img/headshot@2x.jpg",
  links: [
    ["Google Scholar","https://scholar.google.com/citations?user=_ze57HEAAAAJ&hl=en"],
    ["GitHub","https://github.com/AnwarXahid"],
    ["LinkedIn","https://www.linkedin.com/in/anwar-hossain-zahid-a46195108/"],
    ["X · @xahid1994","https://x.com/xahid1994"]
  ],
  hero: ["Making AI systems", "tell the truth", "and show their work."],
  now: "I’m studying how to spot unsupported claims in model responses and how to check that an agent actually completed the task it reports.",
  about: "Before my PhD, I spent four years building software for banking, government, and mobile devices in Bangladesh. A program could run perfectly and still give someone the wrong answer. That gap now drives my work on AI reliability.",
  advisor: ["Prof. Wei Le","https://weile.work/"],
  timeline: [
    ["2018","Dhaka, Bangladesh","BSc in Computer Science and Engineering at BUET."],
    ["2018–22","Software engineering","Built mobile systems, banking tools, and government platforms."],
    ["2023–present","Ames, Iowa","PhD in Computer Science at Iowa State University."],
    ["2024","Livermore, California","Studied GPU portability at Lawrence Livermore National Laboratory."],
    ["Fall 2026","Visiting Scholar · Mayo Clinic","Worked on expanding the research database for maternal–fetal record linkage in the Department of Obstetrics and Gynecology in Rochester, Minnesota."]
  ],
  teaching: [
    ["Talks & posters","When GPUs disagree","Presented work on cross-platform numerical differences at the LLNL Summer SLAM & Poster Symposium, earning an Honorable Mention."],
    ["Teaching","From Python to foundation models","Led COM S 127 labs and recitations, delivered lectures for COM S 472/572, and helped design the two Introduction to Foundation Models courses with Wei Le and Qi Li."],
    ["Peer review","Computer Science and Information Systems","Journal reviewer for ComSIS in 2026."]
  ]
};
export const navigation = [["Research","research"],["Papers","publications"],["Projects","projects"],["Writing","writing"],["About","about"]] as const;
