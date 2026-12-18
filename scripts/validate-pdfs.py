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
    assert 'AI Engineer & Senior QA Engineer' in normalized
    assert 'QAI Nexus' in text
    assert 'outubro de 2026' not in text and 'October 2026' not in text
    for term in ('MCP', 'Kiro', 'Playwright', '188', '30', '60', 'B2', 'Policy Guard', 'Gemini', 'SQLite', 'JSONL', 'OTLP', 'Grafana', 'GitHub Actions', 'Roadcard', 'Payment Manager', 'CRDC', 'Pamcary', 'Helix', 'Robot Framework', 'Python', 'Postman', 'Sonar', '12', '2025', '2026'):
        assert term in normalized, f'{lang}: missing {term}'
    assert not re.search(r'não há alegação|sem ganho percentual|contract ended|does not imply|not presented as', normalized, re.I)
    # Check reading order without fixing page breaks.
    summary = 'Perfil profissional' if lang == 'pt' else 'Professional profile'
    skills = 'Competências técnicas' if lang == 'pt' else 'Technical expertise'
    experience = 'Experiência profissional' if lang == 'pt' else 'Professional experience'
    education = 'Formação' if lang == 'pt' else 'Education'
    project = 'Projeto autoral' if lang == 'pt' else 'Independent project'
    assert normalized.index(summary) < normalized.index(skills) < normalized.index(project, normalized.index(skills) + len(skills)) < normalized.index(experience) < normalized.index(education, normalized.index(experience))
    assert ('planejei 188' if lang == 'pt' else 'planned 188') in normalized.lower()
    assert 'TQI' in normalized and 'ContaÁgil' in normalized
    required = (
        ('sistemas financeiros regulados', 'cerca de 3 meses', '12 dias úteis', '5 minutos manuais', '30 segundos', 'minha saída do projeto', 'concluída em agosto de 2024')
        if lang == 'pt' else
        ('regulated financial systems', 'around 3 months', '12 working days', '5 manual minutes', '30 seconds', 'my departure from the project', 'completed August 2024')
    )
    for term in required:
        assert term in normalized, f'{lang}: missing {term}'
    bold_text = []
    def collect_bold(fragment, _cm, _tm, font, _size):
        if font and 'bold' in str(font.get('/BaseFont', '')).lower():
            bold_text.append(fragment)
    for page in reader.pages:
        page.extract_text(visitor_text=collect_bold)
    bold = re.sub(r'\s+', ' ', ''.join(bold_text))
    education_text = ('Análise e Desenvolvimento de Sistemas — Universidade Cruzeiro do Sul, concluída em agosto de 2024.'
                      if lang == 'pt' else
                      'Systems Analysis and Development — Universidade Cruzeiro do Sul, completed August 2024.')
    assert education_text in bold, f'{lang}: education text is not fully bold'
    links = [str(annotation.get_object().get('/A', {}).get('/URI', '')) for page in reader.pages for annotation in page.get('/Annots', [])]
    assert 'https://www.linkedin.com/in/priscila-holtermann' in links
    assert all(not url or url.startswith('https://www.linkedin.com/') for url in links)
    assert not re.search(r'\b\d{3}\.\d{3}\.\d{3}-\d{2}\b', text)
    assert '\ufffd' not in text
    results.append({'language': lang, 'pages': len(pages), 'characters': len(text), 'links': links, 'textExtraction': 'PASS', 'contentAndOrder': 'PASS'})
(out / 'validation.json').write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(results, ensure_ascii=False, indent=2))
