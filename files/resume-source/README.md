# Application résumé bases

- `../Anwar_Resume.pdf`: complete four-page base CV, including all eight professional projects, teaching, publications, leadership, and honors.
- `../Anwar_Resume_Academic.pdf`: three-page academic CV prioritizing research, publications, and teaching.
- `../Anwar_Resume_Industry.pdf`: two-page industry résumé prioritizing skills and professional experience.
- `../resume.pdf`: identical copy of the base CV, preserving the website's existing CV links.

Run `python3 files/resume-source/build_resumes.py` from the repository to rebuild. The script also works from other directories. Requires Python, ReportLab, and DejaVu Sans fonts at the path specified in the script. Final copies are written to `output/pdf/` and `files/`.

The source ZIP's LaTeX and bibliography are preserved as `original_cv.tex` and `original_publications.bib`; these are archival inputs, not the new build source. Edit `build_resumes.py` to update these versions.

## Content provenance and review

The original uploaded LaTeX/PDF supplies contact details, education, employment dates, projects, bibliography, service, and awards. Repository `_data/experience.yml` supplies the Mayo entry and fuller employment descriptions. `_pages/about-me.md` and `_includes/course-design.html` supply research descriptions, teaching, curriculum work, and additional technical skills.

Mayo is described as Visiting Scholar, Fall 2026, Department of Obstetrics and Gynecology, working on Research Database Expansion for Maternal-Fetal Record Linkage. No unprovided tools, outcomes, patient counts, or performance metrics were added. Exact Mayo start/end months are not available in these sources.

The old summary's unsupported "4+ years of industry experience" was replaced by a description of the documented experience. The two arXiv works remain explicitly labeled preprints. The 2020 publication retains the source bibliography's spelling "Anwar Hossin Zahid" in its author list.

## Application-system compatibility

Single-column layouts, embedded fonts, selectable text, standard section titles, visible contact links, and no photos or layout tables. These PDFs were rendered and visually reviewed; text extraction, page bounds, content presence, and link annotations were checked. Actual parsing by each employer's ATS has not been tested.

Before applying, confirm current contact information and Ph.D. candidacy status, and tailor the industry version to the role. The sources do not provide an expected graduation date, so none is inferred.
