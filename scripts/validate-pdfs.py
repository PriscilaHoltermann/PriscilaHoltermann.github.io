"""Extract and validate the two public résumés with pypdf (bundled runtime)."""
import json
import re
from pathlib import Path
from pypdf import PdfReader

out = Path('artifacts/pdf')
out.mkdir(parents=True, exist_ok=True)
results = []
for lang in ('pt', 'en'):
    reader = PdfReader(f'public/resume-{lang}.pdf')
    pages = [page.extract_text(extraction_mode='plain') or '' for page in reader.pages]
    text = '\n\n'.join(pages)
    (out / f'resume-{lang}.txt').write_text(text, encoding='utf-8')
    normalized = re.sub(r'\s+', ' ', text)
    assert len(pages) == 2, f'{lang}: expected two pages, got {len(pages)}'
    assert 'AI Engineer & Senior QA Engineer' in normalized
    assert 'QAI Nexus' not in text and 'QAI' not in text and 'Nexus' not in text
    assert 'outubro de 2026' not in text and 'October 2026' not in text
    for term in ('AI & Agentic Engineering', 'Context & Prompt Engineering', 'AI Governance', 'MCP', 'Kiro', 'Prompt Engineering', 'Context Engineering', 'Pamcary', 'Playwright', '188', '30', '60', 'B2'):
        assert term in normalized, f'{lang}: missing {term}'
    assert not re.search(r'não há alegação|sem ganho percentual|contract ended|does not imply|not presented as', normalized, re.I)
    # The first page presents profile then expertise; page two starts experience.
    summary = 'Perfil profissional' if lang == 'pt' else 'Professional profile'
    skills = 'Competências técnicas' if lang == 'pt' else 'Technical expertise'
    experience = 'Experiência profissional' if lang == 'pt' else 'Professional experience'
    education = 'Formação' if lang == 'pt' else 'Education'
    assert normalized.index(summary) < normalized.index(skills) < normalized.index(experience) < normalized.index(education)
    assert experience in pages[1] and 'TQI' in pages[1] and 'ContaÁgil' in pages[1]
    links = [str(annotation.get_object().get('/A', {}).get('/URI', '')) for page in reader.pages for annotation in page.get('/Annots', [])]
    assert 'https://www.linkedin.com/in/priscila-holtermann' in links
    assert all(not url or url.startswith('https://www.linkedin.com/') for url in links)
    assert not re.search(r'\b\d{3}\.\d{3}\.\d{3}-\d{2}\b', text)
    assert '\ufffd' not in text
    results.append({'language': lang, 'pages': len(pages), 'characters': len(text), 'links': links, 'textExtraction': 'PASS', 'contentAndOrder': 'PASS'})
(out / 'validation.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(results, ensure_ascii=False, indent=2))
